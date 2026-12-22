import { useAgentChat } from "@cloudflare/ai-chat/react";
import { useAgent } from "agents/react";
import { useSyncExternalStore } from "react";

import { CHAT_AGENT, CHAT_LIMITS } from "@/api/chat/chat.constants.ts";
import type { IChatSessionOptions, ISocketStatus } from "@/api/chat/chat.interfaces.ts";

function useIsDisconnected(agent: ISocketStatus): boolean {
  function subscribe(onChange: () => void): () => void {
    agent.addEventListener("open", onChange);
    agent.addEventListener("close", onChange);
    return () => {
      agent.removeEventListener("open", onChange);
      agent.removeEventListener("close", onChange);
    };
  }

  return useSyncExternalStore(
    subscribe,
    () => agent.readyState !== WebSocket.OPEN && agent.retryCount > 0,
  );
}

export function useChatSession({ slug, initialMessages, readContext }: IChatSessionOptions) {
  const agent = useAgent({ agent: CHAT_AGENT, name: slug });
  const isDisconnected = useIsDisconnected(agent);
  const { messages, sendMessage, stop, error, status, isStreaming, isRecovering } = useAgentChat({
    agent,
    getInitialMessages: null,
    messages: initialMessages,
    body: () => {
      const { model, anchor, selection } = readContext();
      return {
        model,
        anchor: anchor.slice(0, CHAT_LIMITS.anchor),
        selection: selection.slice(0, CHAT_LIMITS.selection),
      };
    },
  });

  return {
    messages,
    error,
    isDisconnected,
    isBusy: status === "submitted" || isStreaming || isRecovering,
    ask: (text: string) => void sendMessage({ text }),
    stop: () => void stop(),
  };
}
