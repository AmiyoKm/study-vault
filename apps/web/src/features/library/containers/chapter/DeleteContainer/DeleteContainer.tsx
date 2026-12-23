import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { itemKeys } from "@/api/items/items.keys.ts";
import { useDeleteItem } from "@/api/items/items.mutations.ts";
import { DeleteDialog } from "@/features/library/components/item-form/DeleteDialog/index.ts";
import type { IDeleteContainerProps } from "@/features/library/containers/chapter/DeleteContainer/DeleteContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function DeleteContainer({ slug, title, onClose }: IDeleteContainerProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useDeleteItem();

  async function handleDeleted() {
    await navigate({ to: "/library" });
    queryClient.removeQueries({ queryKey: itemKeys.detail(slug) });
  }

  function handleDelete() {
    mutate(slug, {
      onSuccess: () => void handleDeleted(),
    });
  }

  return (
    <DeleteDialog
      title="Delete this chapter?"
      description={title}
      error={error && apiErrorMessage(error)}
      isBusy={isPending}
      onDelete={handleDelete}
      onClose={onClose}
    />
  );
}
