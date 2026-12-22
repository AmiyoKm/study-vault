import { useId, useState } from "react";

import { ITEM_LABELS_MAX, LABEL_MAX_LENGTH } from "@/api/items/items.constants.ts";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  useComboboxAnchor,
} from "@/components/ui/combobox.tsx";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field.tsx";
import {
  appendPendingLabel,
  withNewLabel,
} from "@/features/library/components/item-form/LabelsField/LabelsField.helpers.ts";
import type { ILabelsFieldProps } from "@/features/library/components/item-form/LabelsField/LabelsField.interfaces.ts";

export function LabelsField({ value, options, onChange }: ILabelsFieldProps) {
  const [text, setText] = useState("");
  const id = useId();
  const anchor = useComboboxAnchor();
  const isAtLimit = value.length >= ITEM_LABELS_MAX;

  function commitPending() {
    const next = appendPendingLabel(value, text, ITEM_LABELS_MAX);
    if (next !== value) {
      onChange(next);
    }
    setText("");
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>Labels</FieldLabel>
      <Combobox
        multiple={true}
        autoHighlight={true}
        items={withNewLabel(options, text)}
        value={value}
        onValueChange={(labels) => onChange(labels.slice(0, ITEM_LABELS_MAX))}
        inputValue={text}
        onInputValueChange={setText}
      >
        <ComboboxChips ref={anchor}>
          {value.map((label) => (
            <ComboboxChip key={label} aria-label={label} removeLabel={`Remove ${label}`}>
              {label}
            </ComboboxChip>
          ))}
          <ComboboxChipsInput
            id={id}
            maxLength={LABEL_MAX_LENGTH}
            disabled={isAtLimit}
            onBlur={commitPending}
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxList>
            {(label: string) => (
              <ComboboxItem key={label} value={label}>
                {!options.includes(label) && "Add "}
                {label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {isAtLimit && <FieldDescription>Up to {ITEM_LABELS_MAX} labels.</FieldDescription>}
    </Field>
  );
}
