import { Link } from "@tanstack/react-router";
import { PencilIcon } from "lucide-react";

import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";
import type { ITopicLinksProps } from "@/features/navigation/components/sidebar/TopicLinks/TopicLinks.interfaces.ts";

export function TopicLinks({ topics, activeTopic, onNavigate, onIconEdit }: ITopicLinksProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Topics</SidebarGroupLabel>
      <SidebarMenu>
        {topics.map((topic) => (
          <SidebarMenuItem key={topic.name}>
            <SidebarMenuButton
              tooltip={topic.name}
              isActive={activeTopic === topic.name}
              render={<Link to="/library" search={{ topic: topic.name }} />}
              onClick={onNavigate}
            >
              <TopicIcon topic={topic.name} icon={topic.icon} />
              <span>{topic.name}</span>
            </SidebarMenuButton>
            <SidebarMenuAction
              showOnHover={true}
              aria-label={`Change the icon of ${topic.name}`}
              onClick={() => onIconEdit(topic)}
            >
              <PencilIcon />
            </SidebarMenuAction>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
