import type { ReactNode } from "react";

export interface IChatLayoutProps {
  chat: ReactNode;
  title?: string | undefined;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}
