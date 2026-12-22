import { cn } from "cn";
import { ChevronsUpDownIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import type { KeyboardEvent } from "react";
import { useId, useState } from "react";

import {
  filterAutocompleteOptions,
  mergeAutocompleteOptions,
  resolveAddedValue,
  toggleMultiValue,
  toSelectedList,
} from "@/components/form/AutocompleteField/AutocompleteField.helpers.ts";
import type { TAutocompleteFieldProps } from "@/components/form/AutocompleteField/AutocompleteField.types.ts";
import { AutocompleteOptions } from "@/components/form/AutocompleteOptions/index.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";

export function AutocompleteField(props: TAutocompleteFieldProps) {
  const {
    label,
    placeholder,
    searchPlaceholder,
    addPlaceholder,
    options,
    maxLength,
    normalize,
    renderIcon,
  } = props;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");

  const isMulti = props.multiple === true;
  const selected = toSelectedList(props.value);
  const allOptions = mergeAutocompleteOptions(options, selected);
  const visibleOptions = filterAutocompleteOptions(allOptions, query);
  const atLimit = isMulti && props.value.length >= props.maxItems;
  const canAdd = Boolean(resolveAddedValue(draft, allOptions, normalize)) && !atLimit;

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
    }
  }

  function handleSelect(option: string) {
    if (!props.multiple) {
      props.onChange(option);
      setOpen(false);
      setQuery("");
      return;
    }
    props.onChange(toggleMultiValue(props.value, option, props.maxItems));
  }

  function handleAdd() {
    const resolved = resolveAddedValue(draft, allOptions, normalize);
    if (!resolved || atLimit) {
      return;
    }
    setDraft("");
    if (!props.multiple) {
      props.onChange(resolved);
      setOpen(false);
      setQuery("");
      return;
    }
    if (!props.value.includes(resolved)) {
      props.onChange(props.value.concat(resolved));
    }
  }

  function handleAddKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAdd();
    }
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover open={open} onOpenChange={handleOpenChange}>
        {props.multiple && (
          <div className="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border bg-transparent px-2.5 py-1 transition-colors focus-within:ring-3">
            {props.value.map((item) => (
              <Badge key={item} variant="secondary" className="gap-1 pr-0.5">
                {renderIcon?.(item)}
                <span>{item}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${item}`}
                  className="size-4 p-0"
                  onClick={() => props.onChange(props.value.filter((entry) => entry !== item))}
                >
                  <XIcon className="size-3" />
                </Button>
              </Badge>
            ))}
            <PopoverTrigger
              id={id}
              aria-expanded={open}
              className="text-muted-foreground flex min-w-20 flex-1 items-center justify-between gap-2 py-0.5 text-left text-sm outline-none"
            >
              <span className="truncate">{props.value.length === 0 && placeholder}</span>
              <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
            </PopoverTrigger>
          </div>
        )}
        {!props.multiple && (
          <PopoverTrigger
            id={id}
            aria-expanded={open}
            className={cn(
              "border-input dark:bg-input/30 hover:bg-accent/40 focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-transparent px-2.5 text-sm transition-colors outline-none focus-visible:ring-3",
              !props.value && "text-muted-foreground",
            )}
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              {props.value && renderIcon?.(props.value)}
              <span className="truncate">{props.value || placeholder}</span>
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
          </PopoverTrigger>
        )}
        <PopoverContent align="start" className="w-(--anchor-width) gap-0 p-0">
          <div className="flex items-center gap-1.5 border-b px-2.5 py-1.5">
            <SearchIcon className="text-muted-foreground size-4 shrink-0" />
            <Input
              value={query}
              onChange={({ target }) => setQuery(target.value)}
              placeholder={searchPlaceholder}
              className="h-7 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            />
          </div>
          <div className="max-h-52 overflow-y-auto p-1">
            <AutocompleteOptions
              options={visibleOptions}
              selected={selected}
              multiple={isMulti}
              atLimit={atLimit}
              renderIcon={renderIcon}
              onSelect={handleSelect}
            />
          </div>
          <div className="border-t p-2">
            <p className="text-muted-foreground mb-1.5 text-xs font-medium">Add new</p>
            <div className="flex items-center gap-1.5">
              <Input
                value={draft}
                maxLength={maxLength}
                disabled={atLimit}
                placeholder={addPlaceholder}
                className="h-8 text-sm"
                onChange={({ target }) => setDraft(target.value)}
                onKeyDown={handleAddKeyDown}
              />
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                aria-label={addPlaceholder}
                disabled={!canAdd}
                onClick={handleAdd}
              >
                <PlusIcon className="size-4" />
              </Button>
            </div>
            {atLimit && (
              <p className="text-muted-foreground mt-1 text-xs">
                Maximum of {props.maxItems} selected.
              </p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
