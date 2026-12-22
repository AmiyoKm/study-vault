import { useRef, useState } from "react";

import { useUpdateItem } from "@/api/items/items.mutations.ts";
import { useFacets } from "@/api/items/items.queries.ts";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { ItemFields } from "@/features/library/components/item-form/ItemFields/index.ts";
import type { IEditContainerProps } from "@/features/library/containers/item-form/EditContainer/EditContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function EditContainer({ slug, fields: savedFields, onClose }: IEditContainerProps) {
  const isSubmitting = useRef(false);
  const [fields, setFields] = useState(savedFields);
  const [problem, setProblem] = useState<string | null>(null);
  const { data: facets } = useFacets();
  const { mutate, isPending, error } = useUpdateItem();

  function handleSubmit() {
    if (isPending || isSubmitting.current) {
      return;
    }
    if (!fields.topic.trim()) {
      setProblem("Choose or add a topic.");
      return;
    }
    isSubmitting.current = true;
    mutate(
      { slug, fields },
      {
        onSuccess: onClose,
        onSettled: () => {
          isSubmitting.current = false;
        },
      },
    );
  }

  return (
    <FormDialog
      title="Edit"
      submitLabel="Save"
      error={problem ?? (error && apiErrorMessage(error))}
      isDirty={fields !== savedFields}
      isBusy={isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <ItemFields
        value={fields}
        topicOptions={facets?.topics ?? []}
        labelOptions={facets?.labels ?? []}
        onChange={(next) => {
          if (next.topic.trim() && problem) {
            setProblem(null);
          }
          setFields(next);
        }}
      />
    </FormDialog>
  );
}
