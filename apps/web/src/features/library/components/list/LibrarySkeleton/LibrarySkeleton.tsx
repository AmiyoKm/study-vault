import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SKELETON_ROWS } from "@/features/library/components/list/LibrarySkeleton/LibrarySkeleton.constants.ts";

export function LibrarySkeleton() {
  return (
    <div role="status" aria-label="Loading the library" className="flex flex-col gap-2">
      {SKELETON_ROWS.map((row) => (
        <Skeleton key={row} className="h-16 w-full" />
      ))}
    </div>
  );
}
