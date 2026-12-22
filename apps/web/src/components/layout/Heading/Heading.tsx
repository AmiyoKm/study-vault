import { HEADING_CLASSES } from "@/components/layout/Heading/Heading.constants.ts";
import type { IHeadingProps } from "@/components/layout/Heading/Heading.interfaces.ts";

export function Heading({ level: Level, children }: IHeadingProps) {
  return <Level className={HEADING_CLASSES[Level]}>{children}</Level>;
}
