import { Heading } from "@/components/layout/Heading/index.ts";
import type { IPageBarProps } from "@/components/layout/PageBar/PageBar.interfaces.ts";
import { ThemeToggle } from "@/components/layout/ThemeToggle/index.ts";
import { SidebarTrigger } from "@/components/ui/sidebar.tsx";

export function PageBar({ title, action }: IPageBarProps) {
  return (
    <header className="bg-background sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b px-2 sm:px-4">
      <SidebarTrigger />
      <Heading variant="page">{title}</Heading>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        {action}
        <ThemeToggle />
      </div>
    </header>
  );
}
