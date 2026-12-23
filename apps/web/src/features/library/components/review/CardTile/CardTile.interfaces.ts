import type { TCard } from "@/api/cards/cards.types.ts";

export interface ICardTileProps {
  card: TCard;
  onEdit: (card: TCard) => void;
  onDelete: (card: TCard) => void;
}
