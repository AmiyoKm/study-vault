import { CircleCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { focusElement } from "@/features/library/components/review/ReviewCard/ReviewCard.helpers.ts";
import type { IReviewEndProps } from "@/features/library/components/review/ReviewEnd/ReviewEnd.interfaces.ts";

export function ReviewEnd({
  correctCount,
  cardCount,
  hasMore,
  isLoading,
  onContinue,
}: IReviewEndProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleCheckIcon />
        </EmptyMedia>
        <EmptyTitle ref={focusElement} tabIndex={-1} className="outline-none">
          {correctCount} of {cardCount} right
        </EmptyTitle>
      </EmptyHeader>
      {hasMore && (
        <EmptyContent>
          <Button variant="outline" className="h-11" disabled={isLoading} onClick={onContinue}>
            {isLoading && <Spinner data-icon="inline-start" />}
            Continue
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
