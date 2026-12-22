import type { IItemFields } from "@/api/items/items.interfaces.ts";

export const EMPTY_FIELDS: IItemFields = { title: "", topic: "", labels: [] };
export const MEDIA_FILE = /\.(?:mp4|vtt)$/iu;
export const VTT_FILE = /\.vtt$/u;
export const UPLOAD_TYPES = ".html,.htm,.mp4,.vtt";
