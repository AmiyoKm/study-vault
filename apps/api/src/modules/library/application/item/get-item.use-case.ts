import type { IItem, IItemRepository } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export async function getItem(
  { items }: { items: Pick<IItemRepository, "findBySlug"> },
  slug: string,
): Promise<IItem> {
  const item = await items.findBySlug(slug);
  if (!item) {
    throw new LibraryError(ELibraryErrors.ITEM_NOT_FOUND);
  }
  return item;
}
