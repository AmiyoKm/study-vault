import type { ReactNode } from "react";

import type { THeadingSize } from "@/components/layout/Heading/Heading.types.ts";

export interface IHeadingProps {
  size?: THeadingSize;
  children: ReactNode;
}
