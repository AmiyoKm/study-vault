import type { IContainerProps } from "@/components/layout/Container/Container.interfaces.ts";

export function Container({ children }: IContainerProps) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 sm:px-6">{children}</div>
  );
}
