import { useState } from "react";

import { useSaveItem } from "@/api/items/items.mutations.ts";
import { ChapterActions } from "@/features/library/components/chapter/ChapterActions/index.ts";
import { EChapterDialog } from "@/features/library/containers/chapter/ActionsContainer/ActionsContainer.enums.ts";
import type { IActionsContainerProps } from "@/features/library/containers/chapter/ActionsContainer/ActionsContainer.interfaces.ts";
import { DeleteContainer } from "@/features/library/containers/chapter/DeleteContainer/index.ts";
import { EditContainer } from "@/features/library/containers/item-form/EditContainer/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function ActionsContainer({ item, isChatOpen, onChatToggle }: IActionsContainerProps) {
  const [dialog, setDialog] = useState<EChapterDialog | null>(null);
  const { mutate: save, isPending, variables, error } = useSaveItem();
  const { slug, title } = item;
  const isSaved = (isPending && variables.isSaved) || (!isPending && item.isSaved);

  function closeDialog() {
    setDialog(null);
  }

  return (
    <>
      {error && (
        <output role="alert" className="text-destructive text-xs">
          {apiErrorMessage(error)}
        </output>
      )}
      <ChapterActions
        isSaved={isSaved}
        isChatOpen={isChatOpen}
        onSaveToggle={() => save({ slug, isSaved: !isSaved })}
        onChatToggle={onChatToggle}
        onEdit={() => setDialog(EChapterDialog.EDIT)}
        onDelete={() => setDialog(EChapterDialog.DELETE)}
      />
      {dialog === EChapterDialog.EDIT && (
        <EditContainer slug={slug} fields={item} onClose={closeDialog} />
      )}
      {dialog === EChapterDialog.DELETE && (
        <DeleteContainer slug={slug} title={title} onClose={closeDialog} />
      )}
    </>
  );
}
