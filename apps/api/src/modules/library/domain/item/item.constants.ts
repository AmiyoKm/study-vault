export const HTML_EXTENSION_PATTERN = /\.html?$/iu;
export const SLUG_SEPARATOR_PATTERN = /[^a-z0-9]+/gu;
export const SLUG_TRIM_PATTERN = /^-|-$/gu;

export const ITEM_SLUG_MAX = 200;
export const ITEM_TITLE_MAX = 200;
export const ITEM_TOPIC_MAX = 200;
export const ITEM_LABELS_MAX = 10;
export const ITEM_LABEL_MAX = 40;
export const ITEM_ANCHOR_MAX = 200;
export const ITEM_READ_PERCENT_MAX = 100;
export const ITEM_COMPLETE_PERCENT = 90;

export const CHAPTER_SIZE_MAX = 1_048_576;
export const VTT_SIZE_MAX = 1_000_000;
export const MEDIA_SIZE_MAX = 100_000_000;
export const MEDIA_NAME_PATTERN = "^[A-Za-z0-9][\\w.-]*\\.(?:mp4|vtt)$";
