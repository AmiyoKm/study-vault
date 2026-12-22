import { CardGrid } from "@/components/layout/CardGrid/index.ts";
import { Section } from "@/components/layout/Section/index.ts";
import type { IWatchSectionProps } from "@/features/library/components/dashboard/WatchSection/WatchSection.interfaces.ts";
import { VideoCard } from "@/features/library/components/video/VideoCard/index.ts";

export function WatchSection({ videos }: IWatchSectionProps) {
  if (videos.length === 0) {
    return null;
  }
  return (
    <Section title="Continue watching">
      <CardGrid>
        {videos.map((video) => (
          <VideoCard key={video.fileName} video={video} />
        ))}
      </CardGrid>
    </Section>
  );
}
