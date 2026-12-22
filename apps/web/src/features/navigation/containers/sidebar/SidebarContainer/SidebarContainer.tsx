import { useLocation, useSearch } from "@tanstack/react-router";
import { VaultIcon } from "lucide-react";

import { useFacets } from "@/api/items/items.queries.ts";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar.tsx";
import { NavLinks } from "@/features/navigation/components/sidebar/NavLinks/index.ts";
import { TopicLinks } from "@/features/navigation/components/sidebar/TopicLinks/index.ts";
import { toActivePath } from "@/features/navigation/containers/sidebar/SidebarContainer/SidebarContainer.helpers.ts";

export function SidebarContainer() {
  const { setOpenMobile } = useSidebar();
  const pathname = useLocation({ select: (location) => location.pathname });
  const { topic } = useSearch({ strict: false });
  const { data: facets } = useFacets();

  function closeOnPhone() {
    setOpenMobile(false);
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex h-8 items-center gap-2 px-2 text-sm font-semibold">
          <VaultIcon className="size-4 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">Study Vault</span>
        </div>
      </SidebarHeader>
      <SidebarContent role="navigation" aria-label="Main">
        <NavLinks activePath={toActivePath(pathname, topic)} onNavigate={closeOnPhone} />
        {facets && facets.topics.length > 0 && (
          <TopicLinks topics={facets.topics} activeTopic={topic} onNavigate={closeOnPhone} />
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
