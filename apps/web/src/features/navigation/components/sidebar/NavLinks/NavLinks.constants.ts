import {
  BookmarkIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  SquarePlayIcon,
  StickyNoteIcon,
} from "lucide-react";

export const NAV_LINKS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboardIcon },
  { to: "/library", label: "Library", icon: LibraryIcon },
  { to: "/videos", label: "Videos", icon: SquarePlayIcon },
  { to: "/notes", label: "Notes", icon: StickyNoteIcon },
  { to: "/saved", label: "Saved", icon: BookmarkIcon },
] as const;
