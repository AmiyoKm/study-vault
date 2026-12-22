import { Link } from "@tanstack/react-router";

import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";
import { NAV_LINKS } from "@/features/navigation/components/sidebar/NavLinks/NavLinks.constants.ts";
import type { INavLinksProps } from "@/features/navigation/components/sidebar/NavLinks/NavLinks.interfaces.ts";

export function NavLinks({ activePath, onNavigate }: INavLinksProps) {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {NAV_LINKS.map(({ to, label, icon: Icon }) => (
          <SidebarMenuItem key={to}>
            <SidebarMenuButton
              tooltip={label}
              isActive={activePath === to}
              className="data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground"
              render={<Link to={to} />}
              onClick={onNavigate}
            >
              <Icon />
              <span>{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
