import type { TCard } from "@/api/cards/cards.types.ts";

export interface IEditCardContainerProps {
  card: TCard;
  onClose: () => void;
}
