import { useId, useState } from "react";

import { useUploadItem } from "@/api/items/items.mutations.ts";
import { useFacets } from "@/api/items/items.queries.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { ItemFields } from "@/features/library/components/item-form/ItemFields/index.ts";
import { UploadProgress } from "@/features/library/components/item-form/UploadProgress/index.ts";
import {
  EMPTY_FIELDS,
  UPLOAD_TYPES,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.constants.ts";
import {
  findUploadProblem,
  splitUploadFiles,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.helpers.ts";
import type { IUploadContainerProps } from "@/features/library/containers/item-form/UploadContainer/UploadContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function UploadContainer({ onClose }: IUploadContainerProps) {
  const id = useId();
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [fileNumber, setFileNumber] = useState(1);
  const { data: facets } = useFacets();
  const { mutate, isPending, error } = useUploadItem();

  function handleFiles(list: FileList | null) {
    const chosen = Array.from(list ?? []);
    setFiles(chosen);
    setProblem(findUploadProblem(chosen));
  }

  function handleSubmit() {
    const { html, media } = splitUploadFiles(files);
    if (problem || !html) {
      return;
    }
    mutate({ html, media, fields, onFileStart: setFileNumber }, { onSuccess: onClose });
  }

  return (
    <FormDialog
      title="Upload"
      submitLabel="Upload"
      error={problem ?? (error && apiErrorMessage(error))}
      isDirty={files.length > 0 || fields !== EMPTY_FIELDS}
      isBusy={isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <Field>
        <FieldLabel htmlFor={id}>Files</FieldLabel>
        <Input
          id={id}
          type="file"
          multiple={true}
          required={true}
          accept={UPLOAD_TYPES}
          onChange={({ target }) => handleFiles(target.files)}
        />
      </Field>
      <ItemFields value={fields} labelOptions={facets?.labels ?? []} onChange={setFields} />
      {isPending && <UploadProgress fileNumber={fileNumber} fileCount={files.length} />}
    </FormDialog>
  );
}
