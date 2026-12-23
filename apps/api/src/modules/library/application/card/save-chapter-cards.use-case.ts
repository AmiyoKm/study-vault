import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import { trimCardText } from "#api/modules/library/domain/card/card.helpers";
import type { ICardRepository, ICardText } from "#api/modules/library/domain/card/card.interfaces";
import type { IItemRepository } from "#api/modules/library/domain/item/item.interfaces";

export function saveChapterCards(dependencies: {
  cards: Pick<ICardRepository, "replaceAll">;
  items: Pick<IItemRepository, "findBySlug">;
}) {
  return async (slug: string, texts: ICardText[]): Promise<void> => {
    const item = await getItem(dependencies, slug);
    await dependencies.cards.replaceAll(item.id, texts.map(trimCardText));
  };
}
