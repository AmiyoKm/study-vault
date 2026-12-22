import type { IFileStorage } from "#api/modules/library/domain/file/file.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { IVideoRange } from "#api/modules/library/domain/video/video.interfaces";
import { R2_INVALID_RANGE_CODE } from "#api/modules/library/infrastructure/file/file.constants";
import { bindings } from "#api/shared/bindings/bindings.client";

function chapterKey(slug: string): string {
  return `items/${slug}.html`;
}

function videoKey(name: string): string {
  return `media/${name}`;
}

function toPartialRange({ range, size }: R2ObjectBody): IVideoRange | null {
  if (!(range && "offset" in range)) {
    return null;
  }
  const { offset = 0, length = size - offset } = range;
  return { offset, length };
}

async function getVideo(name: string, range: Headers | null): Promise<R2ObjectBody | null> {
  try {
    return await bindings.FILES.get(videoKey(name), { ...(range && { range }) });
  } catch (error) {
    if (error instanceof Error && error.message.includes(R2_INVALID_RANGE_CODE)) {
      throw new LibraryError(ELibraryErrors.INVALID_RANGE, { cause: error });
    }
    throw error;
  }
}

export const fileStorage: IFileStorage = {
  putChapter: async (slug, html) => {
    await bindings.FILES.put(chapterKey(slug), html);
  },
  putVideo: async (name, body) => {
    await bindings.FILES.put(videoKey(name), body);
  },
  readChapter: async (slug) => {
    const chapter = await bindings.FILES.get(chapterKey(slug));
    if (!chapter) {
      throw new LibraryError(ELibraryErrors.FILE_NOT_FOUND);
    }
    return chapter.body;
  },
  readVideo: async (name, range) => {
    const video = await getVideo(name, range);
    if (!video) {
      throw new LibraryError(ELibraryErrors.FILE_NOT_FOUND);
    }
    return {
      body: video.body,
      size: video.size,
      etag: video.httpEtag,
      range: range && toPartialRange(video),
    };
  },
  removeChapter: (slug) => bindings.FILES.delete(chapterKey(slug)),
  removeVideos: async (names) => {
    if (names.length > 0) {
      await bindings.FILES.delete(names.map(videoKey));
    }
  },
};
