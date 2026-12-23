import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type {
  IVideoRepository,
  IVideoSubtitles,
} from "#api/modules/library/domain/video/video.interfaces";

export function listSubtitles(dependencies: { videos: Pick<IVideoRepository, "findSubtitles"> }) {
  return async (name: string): Promise<IVideoSubtitles> => {
    const subtitles = await dependencies.videos.findSubtitles(name);
    if (subtitles === null) {
      throw new LibraryError(ELibraryErrors.VIDEO_NOT_FOUND);
    }
    return subtitles;
  };
}
