import type { TBlock } from "@/api/weeks/weeks.types.ts";

export interface IBlockContainerProps {
  block: TBlock;
  laterDays: string[];
}
