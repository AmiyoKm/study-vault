import { getItem } from "#api/modules/library/application/get-item.use-case";
import type { IItemOutline, ILibrary } from "#api/modules/library/domain/library.interfaces";

export async function getOutline(
  { items, search }: Pick<ILibrary, "items" | "search">,
  slug: string,
): Promise<IItemOutline> {
  const item = await getItem({ items }, slug);
  return { ...item, sections: await search.findSections(item.id) };
}
