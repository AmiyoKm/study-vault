import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type { IFileUpload } from "#api/modules/library/domain/file/file.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  SUBTITLE_EXTENSION,
  SUBTITLE_SIZE_MAX,
} from "#api/modules/library/domain/subtitle/subtitle.constants";
import { parseSubtitleGroups } from "#api/modules/library/domain/subtitle/subtitle.helpers";
import { VIDEO_EXTENSION } from "#api/modules/library/domain/video/video.constants";
import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";

async function saveSubtitles(
  videos: IVideoRepository,
  videoName: string,
  size: number,
  body: ReadableStream,
): Promise<void> {
  if (size > SUBTITLE_SIZE_MAX) {
    throw new LibraryError(ELibraryErrors.INVALID_SUBTITLES);
  }
  const subtitles = parseSubtitleGroups(await new Response(body).text());
  if (subtitles.length === 0) {
    throw new LibraryError(ELibraryErrors.INVALID_SUBTITLES);
  }
  await videos.replaceSubtitles(videoName, subtitles);
}

export async function saveFile(
  { items, videos, files }: ILibrary,
  { slug, name, size, body }: IFileUpload,
): Promise<void> {
  if (!body) {
    throw new LibraryError(ELibraryErrors.EMPTY_FILE);
  }
  await getItem({ items }, slug);
  const videoName = name.replace(SUBTITLE_EXTENSION, VIDEO_EXTENSION);
  const chapterVideoNames = await videos.findNames(slug);
  if (!chapterVideoNames.includes(videoName)) {
    throw new LibraryError(ELibraryErrors.FILE_NOT_IN_CHAPTER);
  }
  if (name.endsWith(VIDEO_EXTENSION)) {
    return files.putVideo(videoName, body);
  }
  return saveSubtitles(videos, videoName, size, body);
}
