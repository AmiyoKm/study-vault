import { useState } from "react";

import { useAnswerCard } from "@/api/cards/cards.mutations.ts";
import { FieldError } from "@/components/ui/field.tsx";
import { ReviewCard } from "@/features/library/components/review/ReviewCard/index.ts";
import { ReviewChoice } from "@/features/library/components/review/ReviewChoice/index.ts";
import { ReviewEnd } from "@/features/library/components/review/ReviewEnd/index.ts";
import { ReviewSteps } from "@/features/library/components/review/ReviewSteps/index.ts";
import type { ISessionContainerProps } from "@/features/library/containers/review/SessionContainer/SessionContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function SessionContainer({
  queue: { cards, total },
  isLoading,
  onContinue,
}: ISessionContainerProps) {
  const [results, setResults] = useState<boolean[]>([]);
  const [isSure, setIsSure] = useState<boolean | null>(null);
  const { mutate, isPending, error } = useAnswerCard();
  const submit = useSingleSubmit(mutate, ({ isCorrect }) => {
    setResults([...results, isCorrect]);
    setIsSure(null);
  });

  const card = cards[results.length];
  if (!card) {
    return (
      <ReviewEnd
        correctCount={results.filter(Boolean).length}
        cardCount={cards.length}
        hasMore={total > cards.length}
        isLoading={isLoading}
        onContinue={onContinue}
      />
    );
  }

  function handleGrade(isCorrect: boolean) {
    if (!card || isSure === null) {
      return;
    }
    submit({ id: card.id, isSure, isCorrect });
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <ReviewSteps cardCount={cards.length} answeredCount={results.length} />
      <ReviewCard key={card.id} card={card} isRevealed={isSure !== null} />
      <FieldError>{error && apiErrorMessage(error)}</FieldError>
      {isSure === null && <ReviewChoice noLabel="Not sure" yesLabel="Sure" onChoose={setIsSure} />}
      {isSure !== null && (
        <ReviewChoice noLabel="Wrong" yesLabel="Right" isBusy={isPending} onChoose={handleGrade} />
      )}
    </div>
  );
}
