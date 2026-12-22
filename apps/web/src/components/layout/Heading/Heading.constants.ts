import type { THeadingSize } from "@/components/layout/Heading/Heading.types.ts";

export const HEADING_CLASSES: Record<THeadingSize, string> = {
  page: "text-xl leading-tight font-semibold tracking-tight sm:text-2xl",
  bar: "truncate text-sm font-medium",
};
