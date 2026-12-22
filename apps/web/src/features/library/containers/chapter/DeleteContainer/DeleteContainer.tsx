import { useNavigate } from "@tanstack/react-router";

import { useDeleteItem } from "@/api/items/items.mutations.ts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import { FieldError } from "@/components/ui/field.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { IDeleteContainerProps } from "@/features/library/containers/chapter/DeleteContainer/DeleteContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function DeleteContainer({ slug, title, onClose }: IDeleteContainerProps) {
  const navigate = useNavigate();
  const { mutate, isPending, error } = useDeleteItem();

  return (
    <AlertDialog open={true} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this chapter?</AlertDialogTitle>
          <AlertDialogDescription>{title}</AlertDialogDescription>
        </AlertDialogHeader>
        <FieldError>{error && apiErrorMessage(error)}</FieldError>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => mutate(slug, { onSuccess: () => void navigate({ to: "/library" }) })}
          >
            {isPending && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
