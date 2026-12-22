import type { IItemFields } from "@/api/items/items.interfaces.ts";

export const EMPTY_FIELDS: IItemFields = { title: "", topic: "", day: null, labels: [] };
export const HTML_FILE = /\.html?$/iu;
export const MEDIA_FILE = /\.(?:mp4|vtt)$/iu;
export const UPLOAD_TYPES = ".html,.htm,.mp4,.vtt";
