import { Streamdown } from "streamdown";

import {
  HIDDEN_ELEMENTS,
  MARKDOWN_COMPONENTS,
  MARKDOWN_CONTROLS,
  MARKDOWN_LINK_SAFETY,
} from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.constants.ts";
import { createLinkFilter } from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.helpers.ts";
import type { IChatMarkdownProps } from "@/features/chat/components/message/ChatMarkdown/ChatMarkdown.interfaces.ts";

export function ChatMarkdown({ text, sources, isStreaming }: IChatMarkdownProps) {
  return (
    <Streamdown
      components={MARKDOWN_COMPONENTS}
      controls={MARKDOWN_CONTROLS}
      linkSafety={MARKDOWN_LINK_SAFETY}
      disallowedElements={HIDDEN_ELEMENTS}
      urlTransform={createLinkFilter(sources)}
      isAnimating={isStreaming}
    >
      {text}
    </Streamdown>
  );
}
