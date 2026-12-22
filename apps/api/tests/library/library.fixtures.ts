import { items } from "#api/modules/library/infrastructure/item.schema";
import { db } from "#api/shared/db/db.client";

export async function resetItems(): Promise<void> {
  await db.delete(items);
}

export async function insertItems(count: number): Promise<void> {
  const rows = Array.from({ length: count }, (_, index) => ({
    slug: `chapter-${index + 1}`,
    title: `Chapter ${index + 1}`,
    topic: "SQL",
    day: index + 1,
    htmlKey: `items/chapter-${index + 1}.html`,
    createdAt: index,
  }));
  await db.insert(items).values(rows);
}
