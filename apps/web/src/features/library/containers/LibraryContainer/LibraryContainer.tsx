import { useItems } from "@/api/items/items.queries.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ItemList } from "@/features/library/components/ItemList/index.ts";
import { LibraryError } from "@/features/library/components/LibraryError/index.ts";
import { LibrarySkeleton } from "@/features/library/components/LibrarySkeleton/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function LibraryContainer() {
  const { data, error, isPending, isFetching, refetch } = useItems();

  return (
    <AppPage title="Library">
      {isPending && <LibrarySkeleton />}
      {error && (
        <LibraryError
          message={apiErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      )}
      {data && <ItemList items={data.items} />}
    </AppPage>
  );
}
