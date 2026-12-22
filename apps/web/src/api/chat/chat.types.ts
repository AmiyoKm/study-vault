import type { CHAT_MODELS } from "@/api/chat/chat.constants.ts";

export type TChatModel = (typeof CHAT_MODELS)[number]["value"];
