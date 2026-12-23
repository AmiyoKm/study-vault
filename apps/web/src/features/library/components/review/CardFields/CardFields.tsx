import { useId } from "react";

import { CARD_ANSWER_MAX, CARD_PROMPT_MAX } from "@/api/cards/cards.constants.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import type { ICardFieldsProps } from "@/features/library/components/review/CardFields/CardFields.interfaces.ts";

export function CardFields({ value, onChange }: ICardFieldsProps) {
  const id = useId();
  return (
    <>
      <Field>
        <FieldLabel htmlFor={`${id}-prompt`}>Question</FieldLabel>
        <Textarea
          id={`${id}-prompt`}
          required={true}
          maxLength={CARD_PROMPT_MAX}
          value={value.prompt}
          onChange={({ target }) => onChange({ ...value, prompt: target.value })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-answer`}>Answer</FieldLabel>
        <Textarea
          id={`${id}-answer`}
          required={true}
          maxLength={CARD_ANSWER_MAX}
          value={value.answer}
          onChange={({ target }) => onChange({ ...value, answer: target.value })}
        />
      </Field>
    </>
  );
}
