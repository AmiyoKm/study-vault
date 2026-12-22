import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import { ITEM_SLUG_MAX } from "#api/modules/library/domain/item/item.constants";
import {
  isHtmlFileName,
  normalizeLabels,
  toSlug,
} from "#api/modules/library/domain/item/item.helpers";
import type { IItem, IItemUpload } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ISaveItemDependencies } from "#api/modules/library/domain/library/library.interfaces";

export async function saveItem(
  { items, videos, files, parser }: ISaveItemDependencies,
  { html, title, topic, labels }: IItemUpload,
): Promise<IItem> {
  const slug = toSlug(html.name);
  if (!(slug && slug.length <= ITEM_SLUG_MAX && isHtmlFileName(html.name))) {
    throw new LibraryError(ELibraryErrors.INVALID_FILE_NAME);
  }
  if (html.size === 0 || (await html.text()).trim().length === 0) {
    throw new LibraryError(ELibraryErrors.EMPTY_FILE);
  }
  const normalizedLabels = labels && normalizeLabels(labels);
  const chapter = await parser.parse(html);
  const videoNames = chapter.videos.map((video) => video.fileName);
  if (await videos.isUsedElsewhere(slug, videoNames)) {
    throw new LibraryError(ELibraryErrors.VIDEO_IN_OTHER_ITEM);
  }
  const previousNames = await videos.findNames(slug);
  await files.putChapter(slug, chapter.html);
  await items.save({
    slug,
    title: title.trim(),
    topic: topic.trim(),
    labels: normalizedLabels,
    sections: chapter.sections,
    videos: chapter.videos,
  });
  const unusedNames = previousNames.filter((name) => !videoNames.includes(name));
  try {
    await files.removeVideos(unusedNames);
  } catch (error) {
    console.error("Cannot remove the videos", unusedNames, error);
  }
  return getItem({ items }, slug);
}
