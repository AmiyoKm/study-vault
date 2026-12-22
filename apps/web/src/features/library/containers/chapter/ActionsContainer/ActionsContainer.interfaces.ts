import type { TItem } from "@/api/items/items.types.ts";

export interface IActionsContainerProps {
  item: Pick<TItem, "slug" | "title" | "topic" | "labels" | "isSaved">;
  isChatOpen: boolean;
  onChatToggle: () => void;
}
