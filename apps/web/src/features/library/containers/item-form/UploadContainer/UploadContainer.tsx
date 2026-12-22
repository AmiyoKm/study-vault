import { useState } from "react";

import { useUploadItem } from "@/api/items/items.mutations.ts";
import { useFacets } from "@/api/items/items.queries.ts";
import { FileField } from "@/components/form/FileField/index.ts";
import { FormDialog } from "@/features/library/components/item-form/FormDialog/index.ts";
import { EItemFieldsMessages } from "@/features/library/components/item-form/ItemFields/ItemFields.enums.ts";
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
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function UploadContainer({ onClose }: IUploadContainerProps) {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [files, setFiles] = useState<File[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [fileNumber, setFileNumber] = useState(1);
  const { data: facets } = useFacets();
  const { mutate, reset, isPending, error } = useUploadItem();
  const submit = useSingleSubmit(mutate, onClose);

  const isTopicMissing = !fields.topic.trim();
  const fileProblem = files.length > 0 && findUploadProblem(files);
  const topicProblem = hasSubmitted && isTopicMissing && EItemFieldsMessages.TOPIC_MISSING;
  const uploadError = error && apiErrorMessage(error);

  function handleFiles(chosen: File[]) {
    reset();
    setFiles(chosen);
  }

  function handleSubmit() {
    setHasSubmitted(true);
    const { html, media } = splitUploadFiles(files);
    if (fileProblem || !html || isTopicMissing) {
      return;
    }
    submit({ html, media, fields, onFileStart: setFileNumber });
  }

  return (
    <FormDialog
      title="Upload"
      submitLabel="Upload"
      error={[fileProblem, topicProblem, uploadError].find(Boolean) || null}
      isDirty={files.length > 0 || fields !== EMPTY_FIELDS}
      isBusy={isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <FileField
        label="Files"
        placeholder="Choose files"
        accept={UPLOAD_TYPES}
        files={files}
        isDisabled={isPending}
        onChange={handleFiles}
      />
      <ItemFields
        value={fields}
        topicOptions={facets?.topics ?? []}
        labelOptions={facets?.labels ?? []}
        onChange={setFields}
      />
      {isPending && <UploadProgress fileNumber={fileNumber} fileCount={files.length} />}
    </FormDialog>
  );
}
