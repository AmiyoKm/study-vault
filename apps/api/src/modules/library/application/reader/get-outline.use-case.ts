import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import type { IItemOutline } from "#api/modules/library/domain/reader/reader.interfaces";

export async function getOutline(
  { items, chapters }: Pick<ILibrary, "items" | "chapters">,
  slug: string,
): Promise<IItemOutline> {
  const item = await getItem({ items }, slug);
  return { ...item, sections: await chapters.findSections(item.id) };
}
