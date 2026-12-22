import { useId, useRef } from "react";

import { AutocompleteAdd } from "@/components/form/AutocompleteAdd/index.ts";
import { useAutocomplete } from "@/components/form/AutocompleteField/AutocompleteField.helpers.ts";
import type { TAutocompleteFieldProps } from "@/components/form/AutocompleteField/AutocompleteField.types.ts";
import { AutocompleteOptions } from "@/components/form/AutocompleteOptions/index.ts";
import { AutocompleteTags } from "@/components/form/AutocompleteTags/index.ts";
import { AutocompleteTrigger } from "@/components/form/AutocompleteTrigger/index.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Popover, PopoverContent } from "@/components/ui/popover.tsx";

export function AutocompleteField(props: TAutocompleteFieldProps) {
  const { label, placeholder, searchPlaceholder, addPlaceholder, maxLength, renderIcon } = props;
  const id = useId();
  const labelId = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const field = useAutocomplete(props);

  return (
    <Field>
      <FieldLabel id={labelId} htmlFor={id}>
        {label}
      </FieldLabel>
      <Popover
        open={field.isOpen}
        onOpenChange={(isOpen, { reason }) => field.handleOpenChange(isOpen, reason)}
      >
        <div ref={anchor}>
          {props.multiple && (
            <AutocompleteTags
              id={id}
              labelId={labelId}
              values={props.value}
              placeholder={placeholder}
              renderIcon={renderIcon}
              onRemove={field.handleSelect}
            />
          )}
          {!props.multiple && (
            <AutocompleteTrigger
              id={id}
              labelId={labelId}
              value={props.value}
              placeholder={placeholder}
              icon={props.value && renderIcon?.(props.value)}
            />
          )}
        </div>
        <PopoverContent
          anchor={anchor}
          align="start"
          aria-label={label}
          className="w-(--anchor-width) min-w-60 gap-0 p-0"
        >
          <AutocompleteOptions
            options={field.options}
            selected={field.selected}
            searchPlaceholder={searchPlaceholder}
            isMultiple={props.multiple === true}
            isAtLimit={field.isAtLimit}
            renderIcon={renderIcon}
            onSelect={field.handleSelect}
          />
          <AutocompleteAdd
            draft={field.draft}
            label={addPlaceholder}
            maxLength={maxLength}
            canAdd={field.canAdd}
            isAtLimit={field.isAtLimit}
            onDraftChange={field.setDraft}
            onAdd={field.handleAdd}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
