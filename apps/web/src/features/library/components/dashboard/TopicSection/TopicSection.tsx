import { Section } from "@/components/layout/Section/index.ts";
import type { ITopicSectionProps } from "@/features/library/components/dashboard/TopicSection/TopicSection.interfaces.ts";
import { TopicTile } from "@/features/library/components/dashboard/TopicTile/index.ts";

export function TopicSection({ topics, videoCount, watchedVideoCount }: ITopicSectionProps) {
  return (
    <Section title="Topics" note={`${watchedVideoCount} of ${videoCount} videos watched`}>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((progress) => (
          <TopicTile key={progress.topic} progress={progress} />
        ))}
      </ul>
    </Section>
  );
}
