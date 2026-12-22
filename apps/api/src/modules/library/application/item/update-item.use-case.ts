import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import { normalizeLabels } from "#api/modules/library/domain/item/item.helpers";
import type { IItem, IItemChanges } from "#api/modules/library/domain/item/item.interfaces";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function updateItem(
  { items }: ILibrary,
  slug: string,
  { title, topic, isSaved, isCompleted, labels }: IItemChanges,
): Promise<IItem> {
  await getItem({ items }, slug);
  await items.update(slug, {
    title: title?.trim(),
    topic: topic?.trim(),
    isSaved,
    isCompleted,
    labels: labels && normalizeLabels(labels),
  });
  return getItem({ items }, slug);
}
