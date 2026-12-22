import { Section } from "@/components/layout/Section/index.ts";
import { ItemLink } from "@/features/library/components/dashboard/ItemLink/index.ts";
import type { INextSectionProps } from "@/features/library/components/dashboard/NextSection/NextSection.interfaces.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";

export function NextSection({ nextItems, reviewItems }: INextSectionProps) {
  if (nextItems.length + reviewItems.length === 0) {
    return null;
  }
  return (
    <Section title="Up next">
      <ul className="divide-y border-y">
        {nextItems.map((item) => (
          <ItemLink key={item.slug} item={item} note="Not opened" />
        ))}
        {reviewItems.map((item) => (
          <ItemLink
            key={item.slug}
            item={item}
            note={`Review, last opened ${formatAge(item.lastOpenedAt ?? 0)}`}
          />
        ))}
      </ul>
    </Section>
  );
}
