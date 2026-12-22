import type {
  IStoredVideo,
  IVideoReadOptions,
} from "#api/modules/library/domain/video/video.interfaces";
import { VIDEO_CACHE_CONTROL } from "#api/modules/library/http/file/file.constants";
import { EHttpStatus } from "#api/shared/http/http.enums";

export function toChapterResponse(body: ReadableStream): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "frame-ancestors 'self'",
      "Cache-Control": "private, no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function toVideoResponse({ body, size, etag, range }: IStoredVideo): Response {
  if (!body) {
    return new Response(null, {
      status: EHttpStatus.NOT_MODIFIED,
      headers: {
        "Cache-Control": VIDEO_CACHE_CONTROL,
        ETag: etag,
      },
    });
  }
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Content-Length": String(range?.length ?? size),
    "Accept-Ranges": "bytes",
    "Cache-Control": VIDEO_CACHE_CONTROL,
    "X-Content-Type-Options": "nosniff",
    ETag: etag,
  });
  if (!range) {
    return new Response(body, { headers });
  }
  const { offset, length } = range;
  headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${size}`);
  return new Response(body, { status: EHttpStatus.PARTIAL_CONTENT, headers });
}

export function toVideoReadOptions({ headers }: Request): IVideoReadOptions {
  let range: Headers | null = null;
  if (headers.has("Range")) {
    range = headers;
  }
  return {
    range,
    ifRange: headers.get("If-Range"),
    ifNoneMatch: headers.get("If-None-Match"),
  };
}
