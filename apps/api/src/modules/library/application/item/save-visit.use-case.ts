import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function saveVisit({ items }: Pick<ILibrary, "items">, slug: string): Promise<void> {
  await getItem({ items }, slug);
  await items.saveVisit(slug);
}
