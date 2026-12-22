import { FilterSelect } from "@/features/library/components/FilterSelect/index.ts";
import type { ILibraryFiltersProps } from "@/features/library/components/LibraryFilters/LibraryFilters.interfaces.ts";
import { SearchField } from "@/features/library/components/SearchField/index.ts";

export function LibraryFilters({ filters, facets, isSearching, onChange }: ILibraryFiltersProps) {
  const { q = "", topic = "", label = "", day = "" } = filters;
  const { topics = [], labels = [], days = [] } = facets ?? {};

  return (
    <search className="flex flex-col gap-2">
      <SearchField
        value={q}
        isSearching={isSearching}
        onSearch={(text) => onChange({ q: text || undefined })}
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FilterSelect
          label="Topic"
          allLabel="All topics"
          value={topic}
          options={topics}
          onChange={(value) => onChange({ topic: value || undefined })}
        />
        <FilterSelect
          label="Day"
          allLabel="All days"
          value={String(day)}
          options={days.map(String)}
          onChange={(value) => onChange({ day: Number(value) || undefined })}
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
