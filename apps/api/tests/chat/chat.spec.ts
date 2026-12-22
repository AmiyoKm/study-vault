import { afterEach, beforeEach, expect, mock, test } from "bun:test";

import { answerWebSearch, ask, lastToolResult, modelText } from "#api-tests/chat/chat.fixtures";
import { SUBTITLES } from "#api-tests/library/library.constants";
import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";
import { scriptModel, textReply, toolReply } from "#api-tests/model/model.fixtures";
import { TEST_ORIGIN, TEST_SEARCH_KEY } from "#api-tests/setup/setup.constants";
import { fetchChatClient } from "#api-tests/setup/setup.fixtures";

beforeEach(async () => {
  await resetLibrary();
  await uploadChapter();
});

afterEach(() => mock.restore());

test("streams the answer of the selected model", async () => {
  const calls = scriptModel(textReply("A retry runs the job again."));

  const { stream } = await ask({ slug: "queues", model: "@cf/openai/gpt-oss-120b" });

  expect(stream).toContain("A retry runs the job again.");
  expect(calls.map(({ model }) => model)).toEqual(["@cf/openai/gpt-oss-120b"]);
});

test("gives the model the outline, the open section and the selected text", async () => {
  const calls = scriptModel(textReply("Yes."));

  await ask({ slug: "queues", anchor: "retries", selection: "attempts > 3" });

  const instructions = modelText(calls, 0);
  expect(instructions).toContain('"Queues" (slug queues)');
  expect(instructions).toContain("- section-1: Post-commit enqueue");
  expect(instructions).toContain('heading="Retries"');
  expect(instructions).toContain("<selection>\nattempts > 3\n</selection>");
  expect(instructions).not.toContain("The API saves the invoice.");
});

test("answers without a section when the anchor does not exist", async () => {
  const calls = scriptModel(textReply("Yes."));

  const { stream } = await ask({ slug: "queues", anchor: "missing" });

  expect(stream).toContain("Yes.");
  expect(modelText(calls, 0)).not.toContain("<section");
});

test("keeps the history of a chapter apart from other chapters", async () => {
  await uploadChapter({ name: "storage.html", title: "Storage", body: "<h2>Keys</h2>" });
  const slug = "storage";
  const calls = scriptModel(textReply("First."), textReply("Second."), textReply("Third."));

  const { messages } = await ask({ slug, text: "Question one" });
  await ask({ slug, text: "Question two", messages });
  await ask({ slug: "queues", text: "Question three" });

  expect(modelText(calls, 1)).toContain("Question one");
  expect(modelText(calls, 2)).not.toContain("Question one");
});

test("clears the chat history when an item is deleted", async () => {
  const calls = scriptModel(textReply("First."), textReply("Second."));

  await ask({ slug: "queues", text: "Question one" });
  await client.api.items({ slug: "queues" }).delete();
  await uploadChapter();
  await ask({ slug: "queues", text: "Question two" });

  expect(modelText(calls, 1)).not.toContain("Question one");
});

test("finds a section of a different chapter and links to it", async () => {
  await uploadChapter({
    name: "storage.html",
    title: "Storage",
    body: '<h2 id="keys">Keys</h2><p>A partition key spreads the load.</p>',
  });
  const calls = scriptModel(toolReply("search_library", { query: "partition" }), textReply("Ok."));

  await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("/items/storage#keys");
});

test("links a transcript match to the time in the video", async () => {
  await uploadFile("queues", "queues-ch1.vtt", SUBTITLES);
  const calls = scriptModel(toolReply("search_library", { query: "receipt" }), textReply("Ok."));

  await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("/items/queues?video=queues-ch1.mp4&time=75");
});

test("reads a section of a chapter", async () => {
  const input = { slug: "queues", anchor: "section-1" };
  const calls = scriptModel(toolReply("read_item", input), textReply("Ok."));

  await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("The API saves the invoice.");
});

test("tells the model when a section does not exist", async () => {
  const input = { slug: "queues", anchor: "missing" };
  const calls = scriptModel(toolReply("read_item", input), textReply("Ok."));

  const { stream } = await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("The library has no section");
  expect(stream).toContain("Ok.");
});

test("searches the web", async () => {
  const requests = answerWebSearch(
    Response.json({ results: [{ title: "Docs", url: "https://a.example", content: "Fresh" }] }),
  );
  const calls = scriptModel(toolReply("web_search", { query: "bullmq" }), textReply("Ok."));

  await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("https://a.example");
  expect(requests).toEqual([
    {
      authorization: `Bearer ${TEST_SEARCH_KEY}`,
      body: expect.objectContaining({ query: "bullmq" }),
    },
  ]);
});

test.each([
  [429, "The web search limit is reached."],
  [432, "The web search limit is reached."],
  [433, "The web search limit is reached."],
  [500, "The web search failed."],
])("answers when the web search returns %d", async (status, message) => {
  answerWebSearch(Response.json({ detail: { error: "private detail" } }, { status }));
  const calls = scriptModel(toolReply("web_search", { query: "bullmq" }), textReply("Ok."));

  const { stream } = await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain(message);
  expect(stream).toContain("Ok.");
  expect(stream).not.toContain("private detail");
});

test.each([
  ["a 502 HTML page", new Response("<html>Bad Gateway</html>", { status: 502 })],
  ["invalid JSON", new Response("not json", { status: 200 })],
  ["a network error", new Error("network timeout")],
])("maps %s from web search to SEARCH_FAILED", async (_, outcome) => {
  answerWebSearch(outcome);
  const calls = scriptModel(toolReply("web_search", { query: "bullmq" }), textReply("Ok."));

  const { stream } = await ask({ slug: "queues" });

  expect(lastToolResult(calls)).toContain("The web search failed.");
  expect(stream).toContain("Ok.");
});

test("asks for text and no tool in the fifth step", async () => {
  const step = toolReply("search_library", { query: "retries" });
  const calls = scriptModel(step, step, step, step, textReply("The answer."), textReply("Late."));

  const { stream } = await ask({ slug: "queues" });

  expect(calls.map(({ input }) => (input.tools ?? []).length)).toEqual([4, 4, 4, 4, 0]);
  expect(JSON.stringify(calls[3]?.input.messages)).toContain("tool_calls");
  expect(JSON.stringify(calls[4]?.input.messages)).not.toContain("tool_calls");
  expect(modelText(calls, 4)).toContain("You have no tools now.");
  expect(stream).toContain("The answer.");
  expect(stream).not.toContain("Late.");
});

test("gives the model room for a full answer", async () => {
  const calls = scriptModel(textReply("Yes."));

  await ask({ slug: "queues" });

  expect(calls[0]?.input["max_tokens"]).toBe(4096);
});

test("tells the model the date", async () => {
  const calls = scriptModel(textReply("Yes."));
  const [today] = new Date().toISOString().split("T");

  await ask({ slug: "queues" });

  expect(modelText(calls, 0)).toContain(`The learner asks at ${today}`);
});

test("shows the daily limit", async () => {
  const reply = { status: 429, body: "3036: You have used up your daily free allocation" };
  scriptModel(reply, reply, reply);

  const { stream, failed } = await ask({ slug: "queues" });

  expect(stream).toContain("Daily AI limit reached. Resets at 00:00 UTC.");
  expect(failed).toBe(true);
}, 15_000);

test("hides the details of a model failure", async () => {
  scriptModel({ status: 400, body: "5006: private detail" });

  const { stream, failed } = await ask({ slug: "queues" });

  expect(stream).toContain("Could not get an answer");
  expect(stream).not.toContain("private detail");
  expect(failed).toBe(true);
});

test.each([
  { model: "@cf/other/model" },
  { selection: "a".repeat(4001) },
  { anchor: "a".repeat(201) },
])("rejects an invalid request", async (input) => {
  const calls = scriptModel(textReply("No."));

  const { stream, failed } = await ask({ slug: "queues", ...input });

  expect(stream).toContain("Invalid request");
  expect(failed).toBe(true);
  expect(calls).toHaveLength(0);
});

test("fails for a chapter that does not exist", async () => {
  const calls = scriptModel(textReply("No."));

  const { failed } = await ask({ slug: "missing" });

  expect(failed).toBe(true);
  expect(calls).toHaveLength(0);
});

test("rejects a request without an Access token", async () => {
  const response = await fetchChatClient(`${TEST_ORIGIN}/agents/chat-agent/queues`, {
    method: "POST",
  });

  expect(response.status).toBe(403);
});
