import { Button } from "@/components/ui/button.tsx";
import type { IReviewChoiceProps } from "@/features/library/components/review/ReviewChoice/ReviewChoice.interfaces.ts";

export function ReviewChoice({ noLabel, yesLabel, isBusy = false, onChoose }: IReviewChoiceProps) {
  return (
    <div className="flex gap-3">
      <Button
        variant="outline"
        size="lg"
        className="h-11 flex-1"
        disabled={isBusy}
        onClick={() => onChoose(false)}
      >
        {noLabel}
      </Button>
      <Button
        variant="outline"
        size="lg"
        className="h-11 flex-1"
        disabled={isBusy}
        onClick={() => onChoose(true)}
      >
        {yesLabel}
      </Button>
    </div>
  );
}
