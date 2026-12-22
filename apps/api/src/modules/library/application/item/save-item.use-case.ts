import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import {
  isHtmlFileName,
  normalizeLabels,
  toSlug,
} from "#api/modules/library/domain/item/item.helpers";
import type { IItem, IItemUpload } from "#api/modules/library/domain/item/item.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";

export async function saveItem(
  { items, videos, files, parser }: ILibrary,
  { html, title, topic, labels }: IItemUpload,
): Promise<IItem> {
  const slug = toSlug(html.name);
  if (!(slug && isHtmlFileName(html.name))) {
    throw new LibraryError(ELibraryErrors.INVALID_FILE_NAME);
  }
  const chapter = await parser.parse(html);
  if (await videos.isUsedElsewhere(slug, chapter.videoNames)) {
    throw new LibraryError(ELibraryErrors.VIDEO_IN_OTHER_ITEM);
  }
  const previousNames = await videos.findNames(slug);
  await files.putChapter(slug, chapter.html);
  await items.save({
    slug,
    title: title.trim(),
    topic: topic.trim(),
    labels: labels && normalizeLabels(labels),
    sections: chapter.sections,
    videoNames: chapter.videoNames,
  });
  await files.removeVideos(previousNames.filter((name) => !chapter.videoNames.includes(name)));
  return getItem({ items }, slug);
}
