import { Heading } from "@/components/layout/Heading/index.ts";
import type { ISectionProps } from "@/components/layout/Section/Section.interfaces.ts";

export function Section({ title, note, children }: ISectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <Heading variant="section">{title}</Heading>
        {note && <p className="text-muted-foreground text-sm tabular-nums">{note}</p>}
      </div>
      {children}
    </section>
  );
}
