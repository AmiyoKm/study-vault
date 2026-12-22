import type { IItem } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function getItem({ items }: Pick<ILibrary, "items">, slug: string): Promise<IItem> {
  const item = await items.findBySlug(slug);
  if (!item) {
    throw new LibraryError(ELibraryErrors.ITEM_NOT_FOUND);
  }
  return item;
}
