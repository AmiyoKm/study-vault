import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import type {
  IFileUpload,
  ISaveFileDependencies,
} from "#api/modules/library/domain/file/file.interfaces";
import { VTT_SIZE_MAX } from "#api/modules/library/domain/item/item.constants";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import { SUBTITLE_EXTENSION } from "#api/modules/library/domain/subtitle/subtitle.constants";
import { parseSubtitleGroups } from "#api/modules/library/domain/subtitle/subtitle.helpers";
import { VIDEO_EXTENSION } from "#api/modules/library/domain/video/video.constants";
import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";

async function saveSubtitles(
  videos: Pick<IVideoRepository, "replaceSubtitles">,
  videoName: string,
  size: number,
  body: ReadableStream,
): Promise<void> {
  if (size > VTT_SIZE_MAX) {
    throw new LibraryError(ELibraryErrors.INVALID_SUBTITLES);
  }
  const subtitles = parseSubtitleGroups(await new Response(body).text());
  if (subtitles.length === 0) {
    throw new LibraryError(ELibraryErrors.INVALID_SUBTITLES);
  }
  await videos.replaceSubtitles(videoName, subtitles);
}

export async function saveFile(
  { items, videos, files }: ISaveFileDependencies,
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
  if (!name.endsWith(VIDEO_EXTENSION)) {
    await saveSubtitles(videos, videoName, size, body);
    return;
  }
  await files.putVideo(videoName, body);
  const currentVideoNames = await videos.findNames(slug);
  if (!currentVideoNames.includes(videoName)) {
    await files.removeVideos([videoName]);
    throw new LibraryError(ELibraryErrors.FILE_NOT_IN_CHAPTER);
  }
}
