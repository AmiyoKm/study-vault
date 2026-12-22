import { SKELETON_CARDS } from "@/components/feedback/CardSkeleton/CardSkeleton.constants.ts";
import { CardGrid } from "@/components/layout/CardGrid/index.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";

export function CardSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <CardGrid>
        {SKELETON_CARDS.map((card) => (
          <li key={card} className="flex flex-col gap-2">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="h-5 w-2/3" />
          </li>
        ))}
      </CardGrid>
    </div>
  );
}
