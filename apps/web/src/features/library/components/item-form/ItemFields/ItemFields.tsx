import { useId } from "react";

import {
  ITEM_LABELS_MAX,
  ITEM_TEXT_MAX_LENGTH,
  ITEM_TOPIC_MAX,
  LABEL_MAX_LENGTH,
} from "@/api/items/items.constants.ts";
import { AutocompleteField } from "@/components/form/AutocompleteField/index.ts";
import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import type { IItemFieldsProps } from "@/features/library/components/item-form/ItemFields/ItemFields.interfaces.ts";

function normalizeLabel(raw: string): string {
  return raw.replaceAll(",", "").trim().toLowerCase();
}

export function ItemFields({ value, topicOptions, labelOptions, onChange }: IItemFieldsProps) {
  const id = useId();
  const { title, topic, labels } = value;
  const iconByTopic = new Map(topicOptions.map((entry) => [entry.name, entry.icon]));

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
      <AutocompleteField
        label="Topic"
        placeholder="Select topic..."
        searchPlaceholder="Search topics..."
        addPlaceholder="New topic"
        options={topicOptions.map((entry) => entry.name)}
        value={topic}
        maxLength={ITEM_TOPIC_MAX}
        renderIcon={(name) => <TopicIcon topic={name} icon={iconByTopic.get(name) ?? null} />}
        onChange={(next) => onChange({ ...value, topic: next })}
      />
      <AutocompleteField
        multiple={true}
        label="Labels"
        placeholder="Select labels..."
        searchPlaceholder="Search labels..."
        addPlaceholder="New label"
        options={labelOptions}
        value={labels}
        maxItems={ITEM_LABELS_MAX}
        maxLength={LABEL_MAX_LENGTH}
        normalize={normalizeLabel}
        onChange={(next) => onChange({ ...value, labels: next })}
      />
    </>
  );
}
