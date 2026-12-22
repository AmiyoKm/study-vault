import { useNavigate, useSearch } from "@tanstack/react-router";
import { UploadIcon } from "lucide-react";
import { useState } from "react";

import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import { useFacets, useItems } from "@/api/items/items.queries.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { LibraryFilters } from "@/features/library/components/LibraryFilters/index.ts";
import { LibraryResults } from "@/features/library/components/LibraryResults/index.ts";
import { LibrarySkeleton } from "@/features/library/components/LibrarySkeleton/index.ts";
import { LoadError } from "@/features/library/components/LoadError/index.ts";
import { hasFilters } from "@/features/library/containers/LibraryContainer/LibraryContainer.helpers.ts";
import { UploadContainer } from "@/features/library/containers/UploadContainer/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function LibraryContainer() {
  const [isUploading, setIsUploading] = useState(false);
  const filters = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const { data: facets } = useFacets();
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useItems(filters);

  function handleChange(changes: IItemFilters) {
    void navigate({
      search: (previous) => ({ ...previous, page: undefined, ...changes }),
      replace: "q" in changes,
    });
  }

  return (
    <AppPage
      title="Library"
      action={
        <Button onClick={() => setIsUploading(true)}>
          <UploadIcon data-icon="inline-start" />
          Upload
        </Button>
      }
    >
      <title>Library</title>
      <LibraryFilters
        filters={filters}
        facets={facets}
        isSearching={isPlaceholderData}
        onChange={handleChange}
      />
      {isPending && <LibrarySkeleton />}
      {error && (
        <LoadError
          title="Could not load the library"
          message={apiErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      )}
      {data && (
        <LibraryResults
          {...data}
          isFiltered={hasFilters(filters)}
          onClear={() => void navigate({ search: {} })}
          onPageChange={(page) => handleChange({ page })}
        />
      )}
      {isUploading && <UploadContainer onClose={() => setIsUploading(false)} />}
    </AppPage>
  );
}
