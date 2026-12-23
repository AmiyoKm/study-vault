import { Rating } from "ts-fsrs";

import { ECardGrade } from "#api/modules/library/domain/card/card.enums";

export const CARD_RATINGS = {
  [ECardGrade.AGAIN]: Rating.Again,
  [ECardGrade.HARD]: Rating.Hard,
  [ECardGrade.GOOD]: Rating.Good,
} as const;
