import { trimCardText } from "#api/modules/library/domain/card/card.helpers";
import type {
  ICard,
  ICardRepository,
  ICardText,
} from "#api/modules/library/domain/card/card.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function updateCard(dependencies: { cards: Pick<ICardRepository, "update"> }) {
  return async (id: number, text: ICardText): Promise<ICard> => {
    const result = await dependencies.cards.update(id, trimCardText(text));
    if (result.status === "not-found") {
      throw new LibraryError(ELibraryErrors.CARD_NOT_FOUND);
    }
    if (result.status === "duplicate") {
      throw new LibraryError(ELibraryErrors.DUPLICATE_CARD);
    }
    return result.card;
  };
}
