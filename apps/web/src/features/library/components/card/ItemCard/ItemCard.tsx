import { Badge } from "@/components/ui/badge.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { CoverCard } from "@/features/library/components/card/CoverCard/index.ts";
import type { IItemCardProps } from "@/features/library/components/card/ItemCard/ItemCard.interfaces.ts";

export function ItemCard({
  item: { slug, title, topic, labels, readPercent, isCompleted },
}: IItemCardProps) {
  return (
    <CoverCard
      slug={slug}
      topic={topic}
      seed={slug}
      title={title}
      note={topic}
      badge={isCompleted && <Badge className="absolute right-3 bottom-3">Completed</Badge>}
    >
      {!isCompleted && readPercent > 0 && <Progress aria-label="Read" value={readPercent} />}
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
