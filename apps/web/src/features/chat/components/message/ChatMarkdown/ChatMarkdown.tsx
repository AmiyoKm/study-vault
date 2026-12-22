import { Streamdown } from "streamdown";

import {
  MARKDOWN_COMPONENTS,
  MARKDOWN_CONTROLS,
  MARKDOWN_LINK_SAFETY,
} from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.constants.ts";
import type { IChatMarkdownProps } from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.interfaces.ts";

export function ChatMarkdown({ text, isStreaming }: IChatMarkdownProps) {
  return (
    <Streamdown
      components={MARKDOWN_COMPONENTS}
      controls={MARKDOWN_CONTROLS}
      linkSafety={MARKDOWN_LINK_SAFETY}
      isAnimating={isStreaming}
    >
      {text}
    </Streamdown>
  );
}
