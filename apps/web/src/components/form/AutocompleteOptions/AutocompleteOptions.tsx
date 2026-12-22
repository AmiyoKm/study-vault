import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { AutocompleteOption } from "@/components/form/AutocompleteOption/index.ts";
import type { IAutocompleteOptionsProps } from "@/components/form/AutocompleteOptions/AutocompleteOptions.interfaces.ts";
import { Input } from "@/components/ui/input.tsx";
import { filterAutocompleteOptions } from "@/shared/autocomplete/autocomplete.helpers.ts";

export function AutocompleteOptions({
  options,
  selected,
  searchPlaceholder,
  isMultiple,
  isAtLimit,
  renderIcon,
  onSelect,
}: IAutocompleteOptionsProps) {
  const [query, setQuery] = useState("");
  const visible = filterAutocompleteOptions(options, query);

  return (
    <>
      <div className="flex items-center gap-1.5 border-b px-2.5 py-1.5">
        <SearchIcon className="text-muted-foreground size-4 shrink-0" />
        <Input
          value={query}
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          className="h-7 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          onChange={({ target }) => setQuery(target.value)}
        />
      </div>
      <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto p-1">
        {visible.length === 0 && (
          <p className="text-muted-foreground px-2 py-4 text-center text-xs">No matching values</p>
        )}
        {visible.map((option) => (
          <AutocompleteOption
            key={option}
            option={option}
            icon={renderIcon?.(option)}
            isMultiple={isMultiple}
            isSelected={selected.includes(option)}
            isDisabled={isAtLimit && !selected.includes(option)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </>
  );
}
