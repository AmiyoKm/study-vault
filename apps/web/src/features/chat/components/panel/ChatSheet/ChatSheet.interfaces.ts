import type { ReactNode } from "react";

export interface IChatSheetProps {
  onClose: () => void;
  children: ReactNode;
}
