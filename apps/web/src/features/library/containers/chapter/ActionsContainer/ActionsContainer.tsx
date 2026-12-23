import { useState } from "react";

import { useCompleteItem, useSaveItem } from "@/api/items/items.mutations.ts";
import { ChapterActions } from "@/features/library/components/chapter/ChapterActions/index.ts";
import { EChapterDialog } from "@/features/library/containers/chapter/ActionsContainer/ActionsContainer.enums.ts";
import type { IActionsContainerProps } from "@/features/library/containers/chapter/ActionsContainer/ActionsContainer.interfaces.ts";
import { DeleteContainer } from "@/features/library/containers/chapter/DeleteContainer/index.ts";
import { EditContainer } from "@/features/library/containers/item-form/EditContainer/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function ActionsContainer({
  item,
  hasHeadings,
  hasVideos,
  isOutlineOpen,
  outlineId,
  activePanel,
  onOutlineToggle,
  onPanelToggle,
}: IActionsContainerProps) {
  const [dialog, setDialog] = useState<EChapterDialog | null>(null);
  const saveMutation = useSaveItem();
  const completeMutation = useCompleteItem();
  const { slug, title } = item;
  const saveForSlug = saveMutation.variables?.slug === slug;
  const completeForSlug = completeMutation.variables?.slug === slug;
  const isSaved =
    (saveMutation.isPending && saveForSlug && saveMutation.variables.isSaved) ||
    (!(saveMutation.isPending && saveForSlug) && item.isSaved);
  const isCompleted =
    (completeMutation.isPending && completeForSlug && completeMutation.variables.isCompleted) ||
    (!(completeMutation.isPending && completeForSlug) && item.isCompleted);
  const error =
    (saveForSlug && saveMutation.error) || (completeForSlug && completeMutation.error) || null;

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
        isCompleted={isCompleted}
        hasHeadings={hasHeadings}
        hasVideos={hasVideos}
        isOutlineOpen={isOutlineOpen}
        outlineId={outlineId}
        activePanel={activePanel}
        onSaveToggle={() => saveMutation.mutate({ slug, isSaved: !isSaved })}
        onCompleteToggle={() => completeMutation.mutate({ slug, isCompleted: !isCompleted })}
        onOutlineToggle={onOutlineToggle}
        onPanelToggle={onPanelToggle}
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
