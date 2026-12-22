import type { ICardGridProps } from "@/components/layout/CardGrid/CardGrid.interfaces.ts";

export function CardGrid({ children }: ICardGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
  );
}
