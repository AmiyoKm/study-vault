import type { ReactNode } from "react";

export interface IChapterBodyProps {
  error: Error | null;
  isFetching: boolean;
  onRetry: () => void;
  children: ReactNode;
}
