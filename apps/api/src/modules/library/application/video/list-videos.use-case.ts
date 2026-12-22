import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  toSearchExpression,
  toSearchTerms,
} from "#api/modules/library/domain/search/search.helpers";
import type {
  IVideoListRequest,
  IVideoPage,
} from "#api/modules/library/domain/video/video.interfaces";

export async function listVideos(
  { videos }: Pick<ILibrary, "videos">,
  { page, pageSize, q = "" }: IVideoListRequest,
): Promise<IVideoPage> {
  const terms = toSearchTerms(q);
  if (q.trim() && terms.length === 0) {
    return { videos: [], page, pageSize, total: 0 };
  }
  return await videos.findPage({ page, pageSize, terms, expression: toSearchExpression(q) });
}
