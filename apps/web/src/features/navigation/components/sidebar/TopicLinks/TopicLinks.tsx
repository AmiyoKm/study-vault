import { Link } from "@tanstack/react-router";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";
import type { ITopicLinksProps } from "@/features/navigation/components/sidebar/TopicLinks/TopicLinks.interfaces.ts";

export function TopicLinks({ topics, activeTopic, onNavigate }: ITopicLinksProps) {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Topics</SidebarGroupLabel>
      <SidebarMenu>
        {topics.map((topic) => (
          <SidebarMenuItem key={topic}>
            <SidebarMenuButton
              isActive={activeTopic === topic}
              render={<Link to="/library" search={{ topic }} />}
              onClick={onNavigate}
            >
              <span>{topic}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
