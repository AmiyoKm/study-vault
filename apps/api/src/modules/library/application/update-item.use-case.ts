import { getItem } from "#api/modules/library/application/get-item.use-case";
import { normalizeLabels } from "#api/modules/library/domain/item.helpers";
import type { IItem, IItemChanges } from "#api/modules/library/domain/item.interfaces";
import type { ILibrary } from "#api/modules/library/domain/library.interfaces";

export async function updateItem(
  { items }: ILibrary,
  slug: string,
  { title, topic, day, labels }: IItemChanges,
): Promise<IItem> {
  await getItem({ items }, slug);
  await items.update(slug, {
    title: title?.trim(),
    topic: topic?.trim(),
    day,
    labels: labels && normalizeLabels(labels),
  });
  return getItem({ items }, slug);
}
