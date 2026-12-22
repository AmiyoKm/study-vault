import { HEADINGS } from "@/components/layout/Heading/Heading.constants.ts";
import type { IHeadingProps } from "@/components/layout/Heading/Heading.interfaces.ts";

export function Heading({ variant, children }: IHeadingProps) {
  const { level: Level, className } = HEADINGS[variant];
  return <Level className={className}>{children}</Level>;
}
