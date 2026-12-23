import { trimCardText } from "#api/modules/library/domain/card/card.helpers";
import type {
  ICard,
  ICardCreate,
  ICardRepository,
} from "#api/modules/library/domain/card/card.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function createCard(dependencies: { cards: Pick<ICardRepository, "create"> }) {
  return async ({ topic, ...text }: ICardCreate): Promise<ICard> => {
    const card = await dependencies.cards.create({ topic: topic.trim(), ...trimCardText(text) });
    if (!card) {
      throw new LibraryError(ELibraryErrors.DUPLICATE_CARD);
    }
    return card;
  };
}
