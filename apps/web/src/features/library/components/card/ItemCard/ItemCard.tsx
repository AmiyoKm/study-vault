import { Badge } from "@/components/ui/badge.tsx";
import { CoverCard } from "@/features/library/components/card/CoverCard/index.ts";
import type { IItemCardProps } from "@/features/library/components/card/ItemCard/ItemCard.interfaces.ts";

export function ItemCard({ item: { slug, title, topic, labels } }: IItemCardProps) {
  return (
    <CoverCard slug={slug} topic={topic} seed={slug} title={title} note={topic}>
      {labels.length > 0 && (
        <span className="flex flex-wrap gap-1">
          {labels.map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </span>
      )}
    </CoverCard>
  );
}
