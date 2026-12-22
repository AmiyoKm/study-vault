import { HEADING_CLASSES } from "@/components/layout/Heading/Heading.constants.ts";
import type { IHeadingProps } from "@/components/layout/Heading/Heading.interfaces.ts";

export function Heading({ size = "page", children }: IHeadingProps) {
  return <h1 className={HEADING_CLASSES[size]}>{children}</h1>;
}
