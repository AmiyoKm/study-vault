import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import { ETheme } from "@/shared/theme/theme.enums.ts";

export const THEME_OPTIONS = [
  { value: ETheme.LIGHT, label: "Light", icon: SunIcon },
  { value: ETheme.DARK, label: "Dark", icon: MoonIcon },
  { value: ETheme.SYSTEM, label: "System", icon: MonitorIcon },
];
