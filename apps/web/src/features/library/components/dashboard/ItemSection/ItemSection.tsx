import { Section } from "@/components/layout/Section/index.ts";
import { ItemLink } from "@/features/library/components/dashboard/ItemLink/index.ts";
import type { IItemSectionProps } from "@/features/library/components/dashboard/ItemSection/ItemSection.interfaces.ts";

export function ItemSection({ title, items, toNote }: IItemSectionProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <Section title={title}>
      <ul className="bg-card flex flex-col rounded-lg border p-1">
        {items.map((item) => (
          <ItemLink key={item.slug} item={item} note={toNote(item)} />
        ))}
      </ul>
    </Section>
  );
}
