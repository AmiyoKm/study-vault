import { useState } from "react";

import { useUpdateCard } from "@/api/cards/cards.mutations.ts";
import type { TCardText } from "@/api/cards/cards.types.ts";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { ECardFieldsMessages } from "@/features/library/components/review/CardFields/CardFields.enums.ts";
import { CardFields } from "@/features/library/components/review/CardFields/index.ts";
import type { IEditCardContainerProps } from "@/features/library/containers/review/EditCardContainer/EditCardContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function EditCardContainer({ card, onClose }: IEditCardContainerProps) {
  const [text, setText] = useState<TCardText>(card);
  const { mutate, isPending, error } = useUpdateCard();
  const submit = useSingleSubmit(mutate, onClose);

  const prompt = text.prompt.trim();
  const answer = text.answer.trim();
  const problem = !(prompt && answer) && ECardFieldsMessages.TEXT_MISSING;

  function handleSubmit() {
    if (!problem) {
      submit({ id: card.id, prompt, answer });
    }
  }

  return (
    <FormDialog
      title="Edit"
      submitLabel="Save"
      error={problem || (error && apiErrorMessage(error))}
      isDirty={text !== card}
      isBusy={isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CardFields value={text} onChange={setText} />
    </FormDialog>
  );
}
