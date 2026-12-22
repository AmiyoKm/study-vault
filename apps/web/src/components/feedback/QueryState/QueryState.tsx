import { ListSkeleton } from "@/components/feedback/ListSkeleton/index.ts";
import { LoadError } from "@/components/feedback/LoadError/index.ts";
import type { IQueryStateProps } from "@/components/feedback/QueryState/QueryState.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function QueryState<TData>({ query, errorTitle, children }: IQueryStateProps<TData>) {
  const { data, error, isPending, isFetching, refetch } = query;
  return (
    <>
      {error && (
        <LoadError
          title={errorTitle}
          message={apiErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      )}
      {isPending && <ListSkeleton />}
      {data && children(data)}
    </>
  );
}
