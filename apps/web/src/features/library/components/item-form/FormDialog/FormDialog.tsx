import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { FieldError, FieldGroup } from "@/components/ui/field.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { DiscardDialog } from "@/features/library/components/item-form/DiscardDialog/index.ts";
import type { IFormDialogProps } from "@/features/library/components/item-form/FormDialog/FormDialog.interfaces.ts";

export function FormDialog({
  title,
  submitLabel,
  error,
  isDirty,
  isBusy,
  onSubmit,
  onClose,
  children,
}: IFormDialogProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  function handleClose() {
    if (isBusy) {
      return;
    }
    if (!isDirty) {
      onClose();
      return;
    }
    setIsConfirming(true);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent showCloseButton={false} className="max-h-dvh overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup className="gap-4">{children}</FieldGroup>
          <FieldError>{error}</FieldError>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isBusy} onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isBusy}>
              {isBusy && <Spinner data-icon="inline-start" />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
        <DiscardDialog isOpen={isConfirming} onOpenChange={setIsConfirming} onDiscard={onClose} />
      </DialogContent>
    </Dialog>
  );
}
