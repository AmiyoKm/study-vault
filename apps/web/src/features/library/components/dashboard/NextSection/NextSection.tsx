import { CardGrid } from "@/components/layout/CardGrid/index.ts";
import { Section } from "@/components/layout/Section/index.ts";
import { CoverCard } from "@/features/library/components/card/CoverCard/index.ts";
import type { INextSectionProps } from "@/features/library/components/dashboard/NextSection/NextSection.interfaces.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";

export function NextSection({ nextItems, reviewItems }: INextSectionProps) {
  if (nextItems.length + reviewItems.length === 0) {
    return null;
  }
  return (
    <Section title="Up next">
      <CardGrid>
        {nextItems.map(({ slug, title, topic }) => (
          <CoverCard key={slug} slug={slug} topic={topic} seed={slug} title={title} note={topic} />
        ))}
        {reviewItems.map(({ slug, title, topic, lastOpenedAt }) => (
          <CoverCard
            key={slug}
            slug={slug}
            topic={topic}
            seed={slug}
            title={title}
            note={`Review, opened ${formatAge(lastOpenedAt ?? 0)}`}
          />
        ))}
      </CardGrid>
    </Section>
  );
}
