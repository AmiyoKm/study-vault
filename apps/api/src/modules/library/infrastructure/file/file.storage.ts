import type { IFileStorage } from "#api/modules/library/domain/file/file.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type {
  IVideoRange,
  IVideoReadOptions,
} from "#api/modules/library/domain/video/video.interfaces";
import {
  ETAG_STRIP_PATTERN,
  R2_INVALID_RANGE_CODE,
} from "#api/modules/library/infrastructure/file/file.constants";
import type { IFileBucket } from "#api/modules/library/infrastructure/file/file.interfaces";

function chapterKey(slug: string): string {
  return `items/${slug}.html`;
}

function videoKey(name: string): string {
  return `media/${name}`;
}

function normalizeEtag(etag: string): string {
  const match = ETAG_STRIP_PATTERN.exec(etag.trim());
  return match?.groups?.["quoted"] ?? match?.groups?.["raw"] ?? etag.trim();
}

function toPartialRange({ range, size }: R2ObjectBody): IVideoRange | null {
  if (!(range && "offset" in range)) {
    return null;
  }
  const { offset = 0, length = size - offset } = range;
  return { offset, length };
}

async function resolveRange(
  bucket: Pick<IFileBucket, "head">,
  key: string,
  range: Headers | null,
  ifRange: string | null,
): Promise<Headers | null> {
  if (!(range && ifRange)) {
    return range;
  }
  const head = await bucket.head(key);
  if (!head) {
    throw new LibraryError(ELibraryErrors.FILE_NOT_FOUND);
  }
  if (normalizeEtag(ifRange) !== normalizeEtag(head.httpEtag)) {
    return null;
  }
  return range;
}

async function getVideo(
  bucket: Pick<IFileBucket, "get">,
  key: string,
  range: Headers | null,
  ifNoneMatch: string | null,
): Promise<R2Object | R2ObjectBody | null> {
  try {
    return await bucket.get(key, {
      ...(range && { range }),
      ...(ifNoneMatch && { onlyIf: { etagDoesNotMatch: normalizeEtag(ifNoneMatch) } }),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes(R2_INVALID_RANGE_CODE)) {
      throw new LibraryError(ELibraryErrors.INVALID_RANGE, { cause: error });
    }
    throw error;
  }
}

export function createFileStorage(bucket: IFileBucket): IFileStorage {
  return {
    putChapter: async (slug, html) => {
      await bucket.put(chapterKey(slug), html);
    },
    putVideo: async (name, body) => {
      await bucket.put(videoKey(name), body);
    },
    readChapter: async (slug) => {
      const chapter = await bucket.get(chapterKey(slug));
      if (!(chapter && "body" in chapter)) {
        throw new LibraryError(ELibraryErrors.FILE_NOT_FOUND);
      }
      return chapter.body;
    },
    readVideo: async (name, options?: IVideoReadOptions) => {
      const key = videoKey(name);
      const effectiveRange = await resolveRange(
        bucket,
        key,
        options?.range ?? null,
        options?.ifRange ?? null,
      );
      const video = await getVideo(bucket, key, effectiveRange, options?.ifNoneMatch ?? null);
      if (!video) {
        throw new LibraryError(ELibraryErrors.FILE_NOT_FOUND);
      }
      if (!("body" in video)) {
        return { body: null, size: video.size, etag: video.httpEtag, range: null };
      }
      return {
        body: video.body,
        size: video.size,
        etag: video.httpEtag,
        range: effectiveRange && toPartialRange(video),
      };
    },
    removeChapter: (slug) => bucket.delete(chapterKey(slug)),
    removeVideos: async (names) => {
      if (names.length > 0) {
        await bucket.delete(names.map(videoKey));
      }
    },
  };
}
