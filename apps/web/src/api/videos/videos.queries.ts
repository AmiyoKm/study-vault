import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { VIDEO_PAGE_SIZE } from "@/api/videos/videos.constants.ts";
import type { IVideoFilters } from "@/api/videos/videos.interfaces.ts";
import { videoKeys } from "@/api/videos/videos.keys.ts";

export function useVideos({ q, page = 1 }: IVideoFilters) {
  return useQuery({
    queryKey: videoKeys.list({ q, page }),
    queryFn: ({ signal }) =>
      ensureOk(
        api.videos.get({
          query: { page, pageSize: VIDEO_PAGE_SIZE, ...(q && { q }) },
          fetch: { signal },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useItemVideos(slug: string) {
  return useQuery({
    queryKey: videoKeys.byItem(slug),
    queryFn: ({ signal }) => ensureOk(api.items({ slug }).videos.get({ fetch: { signal } })),
    enabled: slug.length > 0,
  });
}

export function useVideoSubtitles(fileName: string) {
  return useQuery({
    queryKey: videoKeys.subtitles(fileName),
    queryFn: ({ signal }) =>
      ensureOk(api.videos({ name: fileName }).subtitles.get({ fetch: { signal } })),
    enabled: fileName.length > 0,
  });
}
