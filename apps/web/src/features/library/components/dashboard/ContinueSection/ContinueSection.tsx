import { Section } from "@/components/layout/Section/index.ts";
import type { IContinueSectionProps } from "@/features/library/components/dashboard/ContinueSection/ContinueSection.interfaces.ts";
import { ItemLink } from "@/features/library/components/dashboard/ItemLink/index.ts";
import { VideoRow } from "@/features/library/components/video/VideoRow/index.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";

export function ContinueSection({ lastItem, startedVideos }: IContinueSectionProps) {
  if (!lastItem) {
    return null;
  }
  return (
    <Section title="Continue">
      <ul className="divide-y border-y">
        <ItemLink item={lastItem} note={`Opened ${formatAge(lastItem.lastOpenedAt ?? 0)}`} />
        {startedVideos.map((video) => (
          <VideoRow key={video.fileName} video={video} />
        ))}
      </ul>
    </Section>
  );
}
