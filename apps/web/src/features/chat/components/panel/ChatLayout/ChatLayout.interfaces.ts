import type { ReactNode } from "react";

export interface IChatLayoutProps {
  chat: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}
