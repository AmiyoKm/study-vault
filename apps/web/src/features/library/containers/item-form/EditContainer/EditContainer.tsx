import { useState } from "react";

import { useUpdateItem } from "@/api/items/items.mutations.ts";
import { useFacets } from "@/api/items/items.queries.ts";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { ItemFields } from "@/features/library/components/item-form/ItemFields/index.ts";
import type { IEditContainerProps } from "@/features/library/containers/item-form/EditContainer/EditContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function EditContainer({ slug, fields: savedFields, onClose }: IEditContainerProps) {
  const [fields, setFields] = useState(savedFields);
  const { data: facets } = useFacets();
  const { mutate, isPending, error } = useUpdateItem();

  return (
    <FormDialog
      title="Edit"
      submitLabel="Save"
      error={error && apiErrorMessage(error)}
      isDirty={fields !== savedFields}
      isBusy={isPending}
      onSubmit={() => mutate({ slug, fields }, { onSuccess: onClose })}
      onClose={onClose}
    >
      <ItemFields value={fields} labelOptions={facets?.labels ?? []} onChange={setFields} />
    </FormDialog>
  );
}
