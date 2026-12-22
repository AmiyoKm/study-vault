import type { IContainerProps } from "@/components/layout/Container/Container.interfaces.ts";

export function Container({ children }: IContainerProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 sm:px-6">{children}</div>
  );
}
