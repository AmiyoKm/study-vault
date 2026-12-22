import { Heading } from "@/components/layout/Heading/index.ts";
import type { ISectionProps } from "@/components/layout/Section/Section.interfaces.ts";

export function Section({ title, note, children }: ISectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Heading level="h2">{title}</Heading>
        {note && <p className="text-muted-foreground text-xs tabular-nums">{note}</p>}
      </div>
      {children}
    </section>
  );
}
