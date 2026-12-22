import { FileIcon, type LucideIcon } from "lucide-react";

import {
  BYTES_PER_UNIT,
  EXTENSION_ICONS,
  SIZE_UNITS,
} from "@/components/form/FileField/FileField.constants.ts";

export function formatFileSize(bytes: number): string {
  const lastUnit = SIZE_UNITS.length - 1;
  let size = bytes;
  let unit = 0;
  while (Math.round(size) >= BYTES_PER_UNIT && unit < lastUnit) {
    size /= BYTES_PER_UNIT;
    unit += 1;
  }
  return `${Math.round(size)} ${SIZE_UNITS[unit]}`;
}

export function findFileIcon(fileName: string): LucideIcon {
  const extension = fileName.split(".").at(-1)?.toLowerCase() ?? "";
  return EXTENSION_ICONS.get(extension) ?? FileIcon;
}
