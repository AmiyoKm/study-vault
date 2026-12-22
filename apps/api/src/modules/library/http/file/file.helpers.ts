import type { IStoredVideo } from "#api/modules/library/domain/video/video.interfaces";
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
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Content-Length": String(range?.length ?? size),
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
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

export function toRangeHeaders({ headers }: Request): Headers | null {
  if (headers.has("If-Range") || !headers.has("Range")) {
    return null;
  }
  return headers;
}
