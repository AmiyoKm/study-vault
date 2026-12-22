import type { ReactNode } from "react";

export interface IFormDialogProps {
  title: string;
  submitLabel: string;
  error: string | null;
  isDirty: boolean;
  isBusy: boolean;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
}

export interface ILeaveGuardOptions {
  isDirty: boolean;
  isBusy: boolean;
}

export interface ILeaveGuard {
  isLeaving: boolean;
  settle: (isBlocked: boolean) => void;
}
