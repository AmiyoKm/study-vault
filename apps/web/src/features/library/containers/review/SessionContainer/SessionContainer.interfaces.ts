import type { TCardQueue } from "@/api/cards/cards.types.ts";

export interface ISessionContainerProps {
  queue: TCardQueue;
  isLoading: boolean;
  onContinue: () => void;
}
