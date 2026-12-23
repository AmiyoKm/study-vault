import type { TBlock, TBlockChange } from "@/api/weeks/weeks.types.ts";

export interface IBlockCardProps {
  block: TBlock;
  laterDays: string[];
  error: string | null;
  isSaving: boolean;
  onChange: (change: TBlockChange) => void;
}
