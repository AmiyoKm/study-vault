import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import type { IItemOutline } from "#api/modules/library/domain/reader/reader.interfaces";

export async function getOutline(
  { items, search }: Pick<ILibrary, "items" | "search">,
  slug: string,
): Promise<IItemOutline> {
  const item = await getItem({ items }, slug);
  return { ...item, sections: await search.findSections(item.id) };
}
