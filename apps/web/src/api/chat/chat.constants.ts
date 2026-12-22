import { ANCHOR_MAX_LENGTH, SELECTION_MAX_LENGTH } from "@study-vault/api/chat/constants";
import { EChatModels } from "@study-vault/api/chat/enums";
import { ETools } from "@study-vault/api/chat/tools";

import type { IChatTool } from "@/api/chat/chat.interfaces.ts";

export const CHAT_AGENT = "ChatAgent";
export const CHAT_AGENT_PATH = "chat-agent";
export const QUESTION_MAX_LENGTH = 4000;

export const CHAT_LIMITS = {
  anchor: ANCHOR_MAX_LENGTH,
  selection: SELECTION_MAX_LENGTH,
} as const;

export const CHAT_MODELS = [
  { value: EChatModels.FAST, label: "GLM 4.7 Flash" },
  { value: EChatModels.STRONG, label: "GPT-OSS 120B" },
] as const;

export const CHAT_TOOLS: Record<ETools, IChatTool> = {
  [ETools.SEARCH_LIBRARY]: { label: "Library", detailKey: "query" },
  [ETools.READ_ITEM]: { label: "Chapter", detailKey: "slug" },
  [ETools.WEB_SEARCH]: { label: "Web", detailKey: "query" },
  [ETools.WEB_FETCH]: { label: "Web page", detailKey: "url" },
};
