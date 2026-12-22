import type { EActivityStates } from "@/features/chat/components/message/ChatActivity/ChatActivity.enums.ts";

export interface IChatActivityProps {
  label: string;
  detail: string;
  state: EActivityStates;
}
