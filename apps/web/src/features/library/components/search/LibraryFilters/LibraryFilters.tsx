import { FilterSelect } from "@/features/library/components/search/FilterSelect/index.ts";
import type { ILibraryFiltersProps } from "@/features/library/components/search/LibraryFilters/LibraryFilters.interfaces.ts";
import { SearchField } from "@/features/library/components/search/SearchField/index.ts";

export function LibraryFilters({ filters, facets, isSearching, onChange }: ILibraryFiltersProps) {
  const { q = "", topic = "", label = "" } = filters;
  const { topics = [], labels = [] } = facets ?? {};

  return (
    <search className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <div className="sm:col-span-2">
        <SearchField
          value={q}
          isSearching={isSearching}
          onSearch={(text) => onChange({ q: text || undefined })}
        />
      </div>
      <FilterSelect
        label="Topic"
        allLabel="All topics"
        value={topic}
        options={topics.map(({ name }) => name)}
        onChange={(value) => onChange({ topic: value || undefined })}
      />
      <FilterSelect
        label="Label"
        allLabel="All labels"
        value={label}
        options={labels}
        onChange={(value) => onChange({ label: value || undefined })}
      />
    </search>
  );
}
