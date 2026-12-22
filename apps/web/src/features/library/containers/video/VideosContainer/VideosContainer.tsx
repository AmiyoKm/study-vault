import { useNavigate, useSearch } from "@tanstack/react-router";

import { useVideos } from "@/api/videos/videos.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { CardGrid } from "@/components/layout/CardGrid/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";
import { SearchField } from "@/features/library/components/search/SearchField/index.ts";
import { VideoCard } from "@/features/library/components/video/VideoCard/index.ts";

export function VideosContainer() {
  const { q, page } = useSearch({ from: "/videos" });
  const navigate = useNavigate({ from: "/videos" });
  const query = useVideos({ q, page });
  return (
    <AppPage title="Videos">
      <search>
        <SearchField
          value={q ?? ""}
          isSearching={query.isPlaceholderData}
          onSearch={(text) => void navigate({ search: { q: text || undefined }, replace: true })}
        />
      </search>
      <QueryState query={query} errorTitle="Could not load the videos">
        {({ videos, ...pages }) => {
          if (pages.total === 0 && q) {
            return <ListEmpty title="No results" onClear={() => void navigate({ search: {} })} />;
          }
          if (pages.total === 0) {
            return <ListEmpty title="No videos" />;
          }
          return (
            <>
              <CardGrid>
                {videos.map((video) => (
                  <VideoCard key={video.fileName} video={video} />
                ))}
              </CardGrid>
              <PageControls
                {...pages}
                isPlaceholderData={query.isPlaceholderData}
                onPageChange={(next, replace = false) =>
                  void navigate({ search: { q, page: next }, replace })
                }
              />
            </>
          );
        }}
      </QueryState>
    </AppPage>
  );
}
