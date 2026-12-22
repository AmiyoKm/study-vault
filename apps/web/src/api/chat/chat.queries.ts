import { getAgentMessages } from "@cloudflare/ai-chat/react";
import { useQuery } from "@tanstack/react-query";

import { CHAT_AGENT } from "@/api/chat/chat.constants.ts";
import { chatKeys } from "@/api/chat/chat.keys.ts";

export function useChatMessages(slug: string) {
  return useQuery({
    queryKey: chatKeys.messages(slug),
    queryFn: () =>
      getAgentMessages({ host: globalThis.location.origin, agent: CHAT_AGENT, name: slug }),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  });
}
