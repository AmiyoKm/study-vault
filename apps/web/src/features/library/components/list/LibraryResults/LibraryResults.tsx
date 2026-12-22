import { ItemList } from "@/features/library/components/list/ItemList/index.ts";
import { LibraryEmpty } from "@/features/library/components/list/LibraryEmpty/index.ts";
import type { ILibraryResultsProps } from "@/features/library/components/list/LibraryResults/LibraryResults.interfaces.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";

export function LibraryResults({
  items,
  page,
  pageSize,
  total,
  isFiltered,
  onClear,
  onPageChange,
}: ILibraryResultsProps) {
  const pageCount = Math.ceil(total / pageSize);

  if (total === 0) {
    return <LibraryEmpty isFiltered={isFiltered} onClear={onClear} />;
  }
  return (
    <>
      <ItemList items={items} />
      {pageCount > 1 && (
        <PageControls page={page} pageCount={pageCount} onPageChange={onPageChange} />
      )}
    </>
  );
}
