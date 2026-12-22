import { SearchIcon } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";

import { ITEM_TEXT_MAX_LENGTH } from "@/api/items/items.constants.ts";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { SEARCH_DELAY_MS } from "@/features/library/components/search/SearchField/SearchField.constants.ts";
import type { ISearchFieldProps } from "@/features/library/components/search/SearchField/SearchField.interfaces.ts";

export function SearchField({ value, isSearching, onSearch }: ISearchFieldProps) {
  const [text, setText] = useState(value);
  const [shownValue, setShownValue] = useState(value);
  const [sentText, setSentText] = useState(value);

  if (value !== shownValue) {
    setShownValue(value);
    if (value !== sentText) {
      setText(value);
      setSentText(value);
    }
  }

  const search = useEffectEvent((next: string) => {
    if (next === value) {
      return;
    }
    setSentText(next);
    onSearch(next);
  });

  useEffect(() => {
    const timer = setTimeout(() => search(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label="Search"
        placeholder="Search"
        maxLength={ITEM_TEXT_MAX_LENGTH}
        value={text}
        onChange={({ target }) => setText(target.value)}
      />
      {isSearching && (
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
