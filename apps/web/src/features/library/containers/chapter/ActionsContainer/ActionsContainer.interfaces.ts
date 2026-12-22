import type { TItem } from "@/api/items/items.types.ts";

export interface IActionsContainerProps {
  item: Pick<TItem, "slug" | "title" | "topic" | "labels" | "isSaved" | "isCompleted">;
  hasHeadings: boolean;
  isOutlineOpen: boolean;
  outlineId: string;
  isChatOpen: boolean;
  onOutlineToggle: () => void;
  onChatToggle: () => void;
}
