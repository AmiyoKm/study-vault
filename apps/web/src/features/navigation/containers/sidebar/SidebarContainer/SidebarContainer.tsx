import { useLocation, useSearch } from "@tanstack/react-router";
import { VaultIcon } from "lucide-react";
import { useState } from "react";

import { useFacets } from "@/api/items/items.queries.ts";
import type { ITopic } from "@/api/topics/topics.interfaces.ts";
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
import { IconContainer } from "@/features/navigation/containers/topic/IconContainer/index.ts";

export function SidebarContainer() {
  const [editedTopic, setEditedTopic] = useState<ITopic | null>(null);
  const { setOpenMobile } = useSidebar();
  const pathname = useLocation({ select: (location) => location.pathname });
  const { topic } = useSearch({ strict: false });
  const { data: facets } = useFacets();

  function closeOnPhone() {
    setOpenMobile(false);
  }

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex h-8 items-center gap-2 font-bold tracking-tight">
            <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
              <VaultIcon className="size-4" />
            </span>
            <span className="truncate group-data-[collapsible=icon]:hidden">Study Vault</span>
          </div>
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label="Main">
          <NavLinks activePath={toActivePath(pathname, topic)} onNavigate={closeOnPhone} />
          {facets && facets.topics.length > 0 && (
            <TopicLinks
              topics={facets.topics}
              activeTopic={topic}
              onNavigate={closeOnPhone}
              onIconEdit={setEditedTopic}
            />
          )}
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      {editedTopic && <IconContainer topic={editedTopic} onClose={() => setEditedTopic(null)} />}
    </>
  );
}
