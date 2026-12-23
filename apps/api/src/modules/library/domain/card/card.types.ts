import type { ICard } from "#api/modules/library/domain/card/card.interfaces";

export type TCardUpdateResult =
  { status: "updated"; card: ICard } | { status: "duplicate" } | { status: "not-found" };
