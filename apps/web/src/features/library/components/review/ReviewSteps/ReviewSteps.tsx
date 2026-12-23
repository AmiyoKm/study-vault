import { toReviewSteps } from "@/features/library/components/review/ReviewSteps/ReviewSteps.helpers.ts";
import type { IReviewProgress } from "@/features/library/components/review/ReviewSteps/ReviewSteps.interfaces.ts";

export function ReviewSteps({ cardCount, answeredCount }: IReviewProgress) {
  return (
    <div className="flex items-center gap-3">
      <div aria-hidden="true" className="flex flex-1 gap-1">
        {toReviewSteps({ cardCount, answeredCount }).map(({ number, isCompleted }) => (
          <span
            key={number}
            data-completed={isCompleted}
            className="bg-muted data-[completed=true]:bg-primary h-2 flex-1 rounded-sm"
          />
        ))}
      </div>
      <p className="text-muted-foreground text-sm tabular-nums">
        {answeredCount + 1} of {cardCount}
      </p>
    </div>
  );
}
