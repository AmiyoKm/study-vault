import type { ReactNode } from "react";

import type { HEADING_CLASSES } from "@/components/layout/Heading/Heading.constants.ts";

export interface IHeadingProps {
  level: keyof typeof HEADING_CLASSES;
  children: ReactNode;
}
