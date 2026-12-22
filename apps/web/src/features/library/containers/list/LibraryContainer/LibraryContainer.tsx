import { useNavigate, useSearch } from "@tanstack/react-router";
import { UploadIcon } from "lucide-react";
import { useState } from "react";

import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import { useFacets, useItems } from "@/api/items/items.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { ItemList } from "@/features/library/components/list/ItemList/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";
import { LibraryFilters } from "@/features/library/components/search/LibraryFilters/index.ts";
import { UploadContainer } from "@/features/library/containers/item-form/UploadContainer/index.ts";
import { hasFilters } from "@/features/library/containers/list/LibraryContainer/LibraryContainer.helpers.ts";

export function LibraryContainer() {
  const [isUploading, setIsUploading] = useState(false);
  const filters = useSearch({ from: "/library" });
  const navigate = useNavigate({ from: "/library" });
  const { data: facets } = useFacets();
  const query = useItems(filters);

  function handleChange(changes: IItemFilters, replace = false) {
    void navigate({
      search: (previous) => ({ ...previous, page: undefined, ...changes }),
      replace: replace || "q" in changes,
    });
  }

  return (
    <AppPage
      title="Library"
      action={
        <Button size="sm" onClick={() => setIsUploading(true)}>
          <UploadIcon data-icon="inline-start" />
          Upload
        </Button>
      }
    >
      <LibraryFilters
        filters={filters}
        facets={facets}
        isSearching={query.isPlaceholderData}
        onChange={handleChange}
      />
      <QueryState query={query} errorTitle="Could not load the library">
        {({ items, ...pages }) => {
          if (pages.total === 0 && hasFilters(filters)) {
            return <ListEmpty title="No results" onClear={() => void navigate({ search: {} })} />;
          }
          if (pages.total === 0) {
            return <ListEmpty title="No materials" />;
          }
          return (
            <>
              <ItemList items={items} hasMatches={filters.q !== undefined} />
              <PageControls
                {...pages}
                isPlaceholderData={query.isPlaceholderData}
                onPageChange={(page, replace) => handleChange({ page }, replace)}
              />
            </>
          );
        }}
      </QueryState>
      {isUploading && <UploadContainer onClose={() => setIsUploading(false)} />}
    </AppPage>
  );
}
