import { SKELETON_ROWS } from "@/components/feedback/ListSkeleton/ListSkeleton.constants.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";

export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-2">
      {SKELETON_ROWS.map((row) => (
        <Skeleton key={row} className="h-16 w-full" />
      ))}
    </div>
  );
}
