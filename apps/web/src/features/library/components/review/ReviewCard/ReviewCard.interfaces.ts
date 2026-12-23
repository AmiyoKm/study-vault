import type { TCard } from "@/api/cards/cards.types.ts";

export interface IReviewCardProps {
  card: TCard;
  isRevealed: boolean;
}
