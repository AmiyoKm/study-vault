import { Outlet } from "@tanstack/react-router";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx";
import { TooltipProvider } from "@/components/ui/tooltip.tsx";
import { CLOSED_SIDEBAR_COOKIE } from "@/features/navigation/containers/sidebar/ShellContainer/ShellContainer.constants.ts";
import { SidebarContainer } from "@/features/navigation/containers/sidebar/SidebarContainer/index.ts";

export function ShellContainer() {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={!document.cookie.includes(CLOSED_SIDEBAR_COOKIE)}>
        <SidebarContainer />
        <SidebarInset className="min-w-0">
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
