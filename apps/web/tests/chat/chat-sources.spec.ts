import { describe, expect, test } from "bun:test";

import type { UIMessage } from "ai";

import { createLinkFilter } from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.helpers.ts";
import { readSources } from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";

const MESSAGES: UIMessage[] = [
  {
    id: "a",
    role: "assistant",
    parts: [
      {
        type: "tool-web_search",
        toolCallId: "1",
        state: "output-available",
        input: { query: "kafka" },
        output: [{ title: "Kafka", url: "https://kafka.apache.org/docs/", text: "" }],
      },
      {
        type: "tool-web_fetch",
        toolCallId: "2",
        state: "output-available",
        input: { url: "https://redis.io/docs?page=2" },
        output: {},
      },
      {
        type: "tool-web_fetch",
        toolCallId: "3",
        state: "output-error",
        input: { url: "https://missing.example" },
        errorText: "404",
      },
    ],
  },
];

function filterLink(url: string): string | null | undefined {
  const filter = createLinkFilter(readSources(MESSAGES));
  return filter(url, "href", { type: "element", tagName: "a", properties: {}, children: [] });
}

describe("createLinkFilter", () => {
  test.each([
    "/items/postgres-indexes#section-3",
    "https://kafka.apache.org/docs",
    "https://kafka.apache.org/docs/#intro",
    "https://redis.io/docs?page=2",
  ])("keeps %p", (url) => {
    expect(filterLink(url)).toBe(url);
  });

  test.each([
    "https://redis.io/docs?page=3",
    "https://missing.example",
    "https://cdn.example/items/postgres-indexes",
    "https://kafka.apache.org",
  ])("drops %p, which no tool returned", (url) => {
    expect(filterLink(url)).toBe("");
  });
});
