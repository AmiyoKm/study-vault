import { useNavigate, useSearch } from "@tanstack/react-router";

import { useVideos } from "@/api/videos/videos.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";
import { VideoRow } from "@/features/library/components/video/VideoRow/index.ts";

export function VideosContainer() {
  const { page = 1 } = useSearch({ from: "/videos" });
  const navigate = useNavigate({ from: "/videos" });
  const query = useVideos(page);
  return (
    <AppPage title="Videos">
      <QueryState query={query} errorTitle="Could not load the videos">
        {({ videos, ...pages }) => {
          if (pages.total === 0) {
            return <ListEmpty title="No videos" />;
          }
          return (
            <>
              <ul className="divide-y border-y">
                {videos.map((video) => (
                  <VideoRow key={video.fileName} video={video} />
                ))}
              </ul>
              <PageControls
                {...pages}
                onPageChange={(next) => void navigate({ search: { page: next } })}
              />
            </>
          );
        }}
      </QueryState>
    </AppPage>
  );
}
