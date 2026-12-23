import type { TCard } from "@/api/cards/cards.types.ts";

export interface IDeleteCardContainerProps {
  card: TCard;
  onClose: () => void;
}
