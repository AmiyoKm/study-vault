import {
  BookmarkIcon,
  BriefcaseBusinessIcon,
  CalendarCheckIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  ListChecksIcon,
  SquarePlayIcon,
  StickyNoteIcon,
  WalletCardsIcon,
} from "lucide-react";

export const NAV_LINKS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboardIcon },
  { to: "/plan", label: "Plan", icon: CalendarCheckIcon },
  { to: "/review", label: "Review", icon: ListChecksIcon },
  { to: "/library", label: "Library", icon: LibraryIcon },
  { to: "/videos", label: "Videos", icon: SquarePlayIcon },
  { to: "/cards", label: "Cards", icon: WalletCardsIcon },
  { to: "/notes", label: "Notes", icon: StickyNoteIcon },
  { to: "/saved", label: "Saved", icon: BookmarkIcon },
  { to: "/jobs", label: "Jobs", icon: BriefcaseBusinessIcon },
] as const;
