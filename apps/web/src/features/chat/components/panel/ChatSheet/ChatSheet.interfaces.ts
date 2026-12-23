import type { ReactNode } from "react";

export interface IChatSheetProps {
  title?: string | undefined;
  onClose: () => void;
  children: ReactNode;
}
