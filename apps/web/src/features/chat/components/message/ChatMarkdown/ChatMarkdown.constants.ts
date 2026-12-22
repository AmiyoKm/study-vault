import type { StreamdownProps } from "streamdown";

import { ChatHeading } from "@/features/chat/components/message/ChatHeading/index.ts";
import { ChatLink } from "@/features/chat/components/message/ChatLink/index.ts";

export const MARKDOWN_COMPONENTS: StreamdownProps["components"] = {
  a: ChatLink,
  h1: ChatHeading,
  h2: ChatHeading,
  h3: ChatHeading,
  h4: ChatHeading,
  h5: ChatHeading,
  h6: ChatHeading,
};

export const HIDDEN_ELEMENTS = ["img"];

export const MARKDOWN_CONTROLS: StreamdownProps["controls"] = {
  table: false,
  code: { copy: true, download: false },
};

export const MARKDOWN_LINK_SAFETY: StreamdownProps["linkSafety"] = { enabled: false };
