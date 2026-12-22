import type { IHeadingProps } from "@/components/layout/Heading/Heading.interfaces.ts";

export function Heading({ children }: IHeadingProps) {
  return (
    <h1 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">{children}</h1>
  );
}
