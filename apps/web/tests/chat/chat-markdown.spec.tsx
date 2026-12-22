import { expect, test } from "bun:test";

import { renderToString } from "react-dom/server";

import { ChatMarkdown } from "@/features/chat/components/message/ChatMarkdown/index.ts";

test("shows no image, also when a tool returned its URL", () => {
  const html = renderToString(
    <ChatMarkdown
      text="Before ![chart](https://a.example/pixel.png) after"
      sources={new Set(["a.example/pixel.png"])}
      isStreaming={false}
    />,
  );

  expect(html).toContain("Before");
  expect(html).toContain("after");
  expect(html).not.toContain("a.example");
});
