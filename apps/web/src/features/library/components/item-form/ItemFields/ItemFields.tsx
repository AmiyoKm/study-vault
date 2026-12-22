import { useId } from "react";

import { ITEM_TEXT_MAX_LENGTH } from "@/api/items/items.constants.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import type { IItemFieldsProps } from "@/features/library/components/item-form/ItemFields/ItemFields.interfaces.ts";
import { LabelsField } from "@/features/library/components/item-form/LabelsField/index.ts";

export function ItemFields({ value, labelOptions, onChange }: IItemFieldsProps) {
  const id = useId();
  const { title, topic, labels } = value;
  return (
    <>
      <Field>
        <FieldLabel htmlFor={`${id}-title`}>Title</FieldLabel>
        <Input
          id={`${id}-title`}
          required={true}
          pattern=".*\S.*"
          maxLength={ITEM_TEXT_MAX_LENGTH}
          value={title}
          onChange={({ target }) => onChange({ ...value, title: target.value })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-topic`}>Topic</FieldLabel>
        <Input
          id={`${id}-topic`}
          required={true}
          pattern=".*\S.*"
          maxLength={ITEM_TEXT_MAX_LENGTH}
          value={topic}
          onChange={({ target }) => onChange({ ...value, topic: target.value })}
        />
      </Field>
      <LabelsField
        value={labels}
        options={labelOptions}
        onChange={(next) => onChange({ ...value, labels: next })}
      />
    </>
  );
}
