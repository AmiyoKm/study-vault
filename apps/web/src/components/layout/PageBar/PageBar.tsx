import { Heading } from "@/components/layout/Heading/index.ts";
import type { IPageBarProps } from "@/components/layout/PageBar/PageBar.interfaces.ts";

export function PageBar({ title, start, end }: IPageBarProps) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
      {start}
      <div className="min-w-0 flex-1">
        <Heading size="bar">{title}</Heading>
      </div>
      {end}
    </header>
  );
}
