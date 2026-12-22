import type { ReactNode } from "react";

import type { HEADINGS } from "@/components/layout/Heading/Heading.constants.ts";

export interface IHeadingProps {
  variant: keyof typeof HEADINGS;
  children: ReactNode;
}
