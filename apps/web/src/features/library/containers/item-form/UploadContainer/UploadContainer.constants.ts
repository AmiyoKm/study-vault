import type { IItemFields } from "@/api/items/items.interfaces.ts";

export const EMPTY_FIELDS: IItemFields = { title: "", topic: "", labels: [] };
export const HTML_FILE = /\.html?$/iu;
export const MEDIA_FILE = /\.(?:mp4|vtt)$/iu;
export const VTT_FILE = /\.vtt$/u;
export const SLUG_SEPARATOR = /[^a-z0-9]+/gu;
export const SLUG_TRIM = /^-+|-+$/gu;
export const UPLOAD_TYPES = ".html,.htm,.mp4,.vtt";
