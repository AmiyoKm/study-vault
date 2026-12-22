import { CaptionsIcon, FileCodeIcon, FileVideoIcon } from "lucide-react";

export const BYTES_PER_UNIT = 1000;
export const SIZE_UNITS = ["B", "kB", "MB", "GB"];
export const EXTENSION_ICONS = new Map([
  ["mp4", FileVideoIcon],
  ["vtt", CaptionsIcon],
  ["html", FileCodeIcon],
  ["htm", FileCodeIcon],
]);
