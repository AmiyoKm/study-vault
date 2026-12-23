import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import { trimCardText } from "#api/modules/library/domain/card/card.helpers";
import type { ICardRepository, ICardText } from "#api/modules/library/domain/card/card.interfaces";
import type { IItemRepository } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function saveChapterCards(dependencies: {
  cards: Pick<ICardRepository, "replaceAll">;
  items: Pick<IItemRepository, "findBySlug">;
}) {
  return async (slug: string, texts: ICardText[]): Promise<void> => {
    const item = await getItem(dependencies, slug);
    const cards = texts.map(trimCardText);
    if (new Set(cards.map((card) => card.prompt)).size < cards.length) {
      throw new LibraryError(ELibraryErrors.DUPLICATE_CARD);
    }
    await dependencies.cards.replaceAll(item.id, cards);
  };
}
