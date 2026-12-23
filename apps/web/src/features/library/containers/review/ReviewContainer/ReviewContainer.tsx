import { useDueCards } from "@/api/cards/cards.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { SessionContainer } from "@/features/library/containers/review/SessionContainer/index.ts";

export function ReviewContainer() {
  const query = useDueCards();
  return (
    <AppPage title="Review">
      <QueryState query={query} errorTitle="Could not load the cards">
        {(queue) => {
          if (queue.cards.length === 0) {
            return <ListEmpty title="No cards due" />;
          }
          return (
            <SessionContainer
              key={query.dataUpdatedAt}
              queue={queue}
              isLoading={query.isFetching}
              onContinue={() => void query.refetch()}
            />
          );
        }}
      </QueryState>
    </AppPage>
  );
}
