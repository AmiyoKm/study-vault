import { FilterSelect } from "@/features/library/components/search/FilterSelect/index.ts";
import type { ILibraryFiltersProps } from "@/features/library/components/search/LibraryFilters/LibraryFilters.interfaces.ts";
import { SearchField } from "@/features/library/components/search/SearchField/index.ts";

export function LibraryFilters({ filters, facets, isSearching, onChange }: ILibraryFiltersProps) {
  const { q = "", topic = "", label = "" } = filters;
  const { topics = [], labels = [] } = facets ?? {};

  return (
    <search className="flex flex-col gap-2">
      <SearchField
        value={q}
        isSearching={isSearching}
        onSearch={(text) => onChange({ q: text || undefined })}
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <FilterSelect
          label="Topic"
          allLabel="All topics"
          value={topic}
          options={topics}
          onChange={(value) => onChange({ topic: value || undefined })}
        />
        <FilterSelect
          label="Label"
          allLabel="All labels"
          value={label}
          options={labels}
          onChange={(value) => onChange({ label: value || undefined })}
        />
      </div>
    </search>
  );
}
