import { useState } from "react";

import type { IAutocomplete } from "@/components/form/AutocompleteField/AutocompleteField.interfaces.ts";
import type { TAutocompleteFieldProps } from "@/components/form/AutocompleteField/AutocompleteField.types.ts";
import {
  mergeAutocompleteOptions,
  resolveAddedValue,
  toggleMultiValue,
  toSelectedList,
} from "@/shared/autocomplete/autocomplete.helpers.ts";

export function useAutocomplete(props: TAutocompleteFieldProps): IAutocomplete {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const selected = toSelectedList(props.value);
  const options = mergeAutocompleteOptions(props.options, selected);
  const isAtLimit = props.multiple === true && selected.length >= props.maxItems;
  const addedValue = resolveAddedValue(draft, options, props.normalize);
  const canAdd = addedValue !== null && !isAtLimit;

  function handleSelect(option: string) {
    if (!props.multiple) {
      props.onChange(option);
      setDraft("");
      setIsOpen(false);
      return;
    }
    props.onChange(toggleMultiValue(props.value, option, props.maxItems));
  }

  function handleAdd() {
    if (!canAdd) {
      return;
    }
    setDraft("");
    if (!(props.multiple && selected.includes(addedValue))) {
      handleSelect(addedValue);
    }
  }

  function handleOpenChange(nextOpen: boolean, reason: string) {
    if (!nextOpen && reason !== "escape-key") {
      handleAdd();
    }
    setDraft("");
    setIsOpen(nextOpen);
  }

  return {
    isOpen,
    draft,
    selected,
    options,
    isAtLimit,
    canAdd,
    setDraft,
    handleSelect,
    handleAdd,
    handleOpenChange,
  };
}
