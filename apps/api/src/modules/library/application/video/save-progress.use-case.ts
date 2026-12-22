import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { isNearEnd } from "#api/modules/library/domain/video/video.helpers";
import type { IVideoProgress } from "#api/modules/library/domain/video/video.interfaces";

export async function saveProgress(
  { videos }: Pick<ILibrary, "videos">,
  name: string,
  progress: IVideoProgress,
): Promise<void> {
  const isSaved = await videos.saveProgress(name, progress, isNearEnd(progress));
  if (!isSaved) {
    throw new LibraryError(ELibraryErrors.VIDEO_NOT_FOUND);
  }
}
