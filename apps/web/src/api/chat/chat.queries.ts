import { useQuery } from "@tanstack/react-query";
import type { UIMessage } from "ai";

import { CHAT_AGENT_PATH } from "@/api/chat/chat.constants.ts";
import { chatKeys } from "@/api/chat/chat.keys.ts";
import { CLIENT_CONFIG } from "@/api/client/client.constants.ts";
import { ApiError } from "@/shared/http/http.helpers.ts";

async function fetchChatMessages(slug: string, signal: AbortSignal): Promise<UIMessage[]> {
  const url = `${globalThis.location.origin}/agents/${CHAT_AGENT_PATH}/${encodeURIComponent(slug)}/get-messages`;
  const response = await globalThis.fetch(url, { signal, headers: CLIENT_CONFIG.headers });
  if (!response.ok) {
    throw new ApiError({ status: response.status, value: null });
  }
  const text = await response.text();
  if (text.trim() === "") {
    return [];
  }
  const parsed: unknown = await new Response(text).json();
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed;
}

export function useChatMessages(slug: string) {
  return useQuery({
    queryKey: chatKeys.messages(slug),
    queryFn: ({ signal }) => fetchChatMessages(slug, signal),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  });
}
