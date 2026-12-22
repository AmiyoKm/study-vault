import { spyOn } from "bun:test";

import type {
  IAnswer,
  IQuestionInput,
  IUiMessage,
  IWebRequest,
} from "#api-tests/chat/chat.interfaces";
import type { IChatFrame } from "#api-tests/chat-client/chat-client.interfaces";
import type { IModelCall } from "#api-tests/model/model.interfaces";
import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchChatClient } from "#api-tests/setup/setup.fixtures";

const token = await createToken();

export async function ask({
  slug = crypto.randomUUID(),
  text = "What is a retry?",
  messages = [],
  ...body
}: IQuestionInput = {}): Promise<IAnswer> {
  const question: IUiMessage = {
    id: crypto.randomUUID(),
    role: "user",
    parts: [{ type: "text", text }],
  };
  const response = await fetchChatClient(`${TEST_ORIGIN}/agents/chat-agent/${slug}`, {
    method: "POST",
    headers: { "Cf-Access-Jwt-Assertion": token },
    body: JSON.stringify({
      messages: [...messages, question],
      model: "@cf/zai-org/glm-4.7-flash",
      anchor: "",
      selection: "",
      ...body,
    }),
  });
  const frames: IChatFrame[] = JSON.parse(await response.text());
  return {
    messages: [...messages, question],
    stream: frames.map((frame) => frame.body).join("\n"),
    failed: frames.some((frame) => frame.error),
  };
}

export function modelText(calls: IModelCall[], index: number): string {
  return (calls[index]?.input.messages ?? []).map(({ content }) => String(content)).join("\n");
}

export function lastToolResult(calls: IModelCall[]): string {
  const result = calls.at(-1)?.input.messages.findLast(({ role }) => role === "tool");
  return String(result?.content);
}

export function answerWeb(
  response: Response | Error,
  pages: Record<string, string> = {},
): IWebRequest[] {
  const requests: IWebRequest[] = [];
  const send = globalThis.fetch;
  async function answer(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    const request = new Request(String(input), init);
    const page = pages[request.url];
    if (page) {
      return new Response(page, { headers: { "content-type": "text/plain" } });
    }
    if (request.url !== "https://api.tavily.com/search") {
      return send(request);
    }
    const body: unknown = await request.json();
    requests.push({ authorization: request.headers.get("authorization"), body });
    if (response instanceof Error) {
      throw response;
    }
    return response;
  }
  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(answer, { preconnect: send.preconnect }),
  );
  return requests;
}
