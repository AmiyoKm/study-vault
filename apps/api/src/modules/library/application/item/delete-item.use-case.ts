import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function deleteItem({ items, videos, files }: ILibrary, slug: string): Promise<void> {
  await getItem({ items }, slug);
  const videoNames = await videos.findNames(slug);
  await items.remove(slug);
  await Promise.all([files.removeChapter(slug), files.removeVideos(videoNames)]);
}
