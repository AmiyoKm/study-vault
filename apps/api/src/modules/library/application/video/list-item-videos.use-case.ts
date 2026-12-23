import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type {
  IItemVideo,
  IVideoRepository,
} from "#api/modules/library/domain/video/video.interfaces";

export function listItemVideos(dependencies: { videos: Pick<IVideoRepository, "findByItemSlug"> }) {
  return async (slug: string): Promise<{ videos: IItemVideo[] }> => {
    const videos = await dependencies.videos.findByItemSlug(slug);
    if (videos === null) {
      throw new LibraryError(ELibraryErrors.ITEM_NOT_FOUND);
    }
    return { videos };
  };
}
