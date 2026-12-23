import type { ICardRepository } from "#api/modules/library/domain/card/card.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function deleteCard(dependencies: { cards: Pick<ICardRepository, "remove"> }) {
  return async (id: number): Promise<void> => {
    const isDeleted = await dependencies.cards.remove(id);
    if (!isDeleted) {
      throw new LibraryError(ELibraryErrors.CARD_NOT_FOUND);
    }
  };
}
