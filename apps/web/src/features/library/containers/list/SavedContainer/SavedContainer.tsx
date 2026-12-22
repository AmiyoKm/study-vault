import { useNavigate, useSearch } from "@tanstack/react-router";

import { useItems } from "@/api/items/items.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ItemList } from "@/features/library/components/list/ItemList/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";

export function SavedContainer() {
  const { page } = useSearch({ from: "/saved" });
  const navigate = useNavigate({ from: "/saved" });
  const query = useItems({ page, isSaved: true });
  return (
    <AppPage title="Saved">
      <QueryState query={query} errorTitle="Could not load the saved chapters">
        {({ items, ...pages }) => {
          if (pages.total === 0) {
            return <ListEmpty title="No saved chapters" />;
          }
          return (
            <>
              <ItemList items={items} hasMatches={false} />
              <PageControls
                {...pages}
                isPlaceholderData={query.isPlaceholderData}
                onPageChange={(next, replace = false) =>
                  void navigate({ search: { page: next }, replace })
                }
              />
            </>
          );
        }}
      </QueryState>
    </AppPage>
  );
}
