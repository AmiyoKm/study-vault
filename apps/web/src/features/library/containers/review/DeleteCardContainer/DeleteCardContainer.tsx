import { useDeleteCard } from "@/api/cards/cards.mutations.ts";
import { DeleteDialog } from "@/features/library/components/item-form/DeleteDialog/index.ts";
import type { IDeleteCardContainerProps } from "@/features/library/containers/review/DeleteCardContainer/DeleteCardContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function DeleteCardContainer({ card: { id, prompt }, onClose }: IDeleteCardContainerProps) {
  const { mutate, isPending, error } = useDeleteCard();

  return (
    <DeleteDialog
      title="Delete this card?"
      description={prompt}
      error={error && apiErrorMessage(error)}
      isBusy={isPending}
      onDelete={() => mutate(id, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
