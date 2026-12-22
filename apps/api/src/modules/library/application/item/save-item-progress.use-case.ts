import { isChapterNearEnd } from "#api/modules/library/domain/item/item.helpers";
import type { IItemProgress } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function saveItemProgress(
  { items }: Pick<ILibrary, "items">,
  slug: string,
  progress: IItemProgress,
): Promise<void> {
  const isSaved = await items.saveProgress(slug, progress, isChapterNearEnd(progress.readPercent));
  if (!isSaved) {
    throw new LibraryError(ELibraryErrors.ITEM_NOT_FOUND);
  }
}
