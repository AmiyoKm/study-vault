import { describe, expect, test } from "bun:test";

import type { UIMessage } from "ai";

import { EActivityStates } from "@/features/chat/components/message/ChatActivity/ChatActivity.enums.ts";
import { toBlocks } from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";
import { isWaiting } from "@/features/chat/components/message/ChatMessages/ChatMessages.helpers.ts";

function answer(...parts: UIMessage["parts"]): UIMessage {
  return { id: "a", role: "assistant", parts };
}

describe("toBlocks", () => {
  test("keeps the order of the text and the tools", () => {
    const message = answer(
      { type: "step-start" },
      {
        type: "tool-web_search",
        toolCallId: "1",
        state: "output-available",
        input: { query: "kafka 4" },
        output: [],
      },
      { type: "text", text: "Kafka 4 has no ZooKeeper." },
    );

    expect(toBlocks(message, false)).toEqual([
      {
        id: "a-1",
        text: "",
        activity: { label: "Web", detail: "kafka 4", state: EActivityStates.DONE },
      },
      { id: "a-2", text: "Kafka 4 has no ZooKeeper.", activity: null },
    ]);
  });

  test.each([
    [true, EActivityStates.RUNNING],
    [false, EActivityStates.FAILED],
  ])("shows an open tool call of an active answer (%p) as %p", (isActive, state) => {
    const message = answer({
      type: "tool-web_fetch",
      toolCallId: "1",
      state: "input-available",
      input: { url: "https://example.com" },
    });

    expect(toBlocks(message, isActive)[0]?.activity?.state).toBe(state);
  });

  test("shows the name of a tool that it does not know", () => {
    const message = answer({
      type: "tool-other",
      toolCallId: "1",
      state: "output-error",
      input: undefined,
      errorText: "x",
    });

    expect(toBlocks(message, false)[0]?.activity).toEqual({
      label: "other",
      detail: "",
      state: EActivityStates.FAILED,
    });
  });
});

describe("isWaiting", () => {
  test("waits until the answer has content", () => {
    expect(isWaiting([answer({ type: "step-start" })])).toBe(true);
    expect(isWaiting([answer({ type: "text", text: "Hi" })])).toBe(false);
  });
});
