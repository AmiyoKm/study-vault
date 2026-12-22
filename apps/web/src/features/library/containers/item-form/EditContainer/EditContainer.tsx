import { useState } from "react";

import { useUpdateItem } from "@/api/items/items.mutations.ts";
import { useFacets } from "@/api/items/items.queries.ts";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { EItemFieldsMessages } from "@/features/library/components/item-form/ItemFields/ItemFields.enums.ts";
import { ItemFields } from "@/features/library/components/item-form/ItemFields/index.ts";
import type { IEditContainerProps } from "@/features/library/containers/item-form/EditContainer/EditContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function EditContainer({ slug, fields: savedFields, onClose }: IEditContainerProps) {
  const [fields, setFields] = useState(savedFields);
  const { data: facets } = useFacets();
  const { mutate, isPending, error } = useUpdateItem();
  const submit = useSingleSubmit(mutate, onClose);

  const topicProblem = !fields.topic.trim() && EItemFieldsMessages.TOPIC_MISSING;

  function handleSubmit() {
    if (!topicProblem) {
      submit({ slug, fields });
    }
  }

  return (
    <FormDialog
      title="Edit"
      submitLabel="Save"
      error={topicProblem || (error && apiErrorMessage(error))}
      isDirty={fields !== savedFields}
      isBusy={isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <ItemFields
        value={fields}
        topicOptions={facets?.topics ?? []}
        labelOptions={facets?.labels ?? []}
        onChange={setFields}
      />
    </FormDialog>
  );
}
