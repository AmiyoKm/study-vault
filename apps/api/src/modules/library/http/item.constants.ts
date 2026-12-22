export const ITEM_PAGE_MAX = 10_000;
export const ITEM_PAGE_SIZE_DEFAULT = 50;
export const ITEM_PAGE_SIZE_MAX = 100;
export const ITEM_TEXT_MAX_LENGTH = 200;
export const ITEM_DAY_MAX = 1000;
export const ITEM_LABELS_MAX = 10;
export const LABEL_MAX_LENGTH = 40;

export const SLUG_PATTERN = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
// biome-ignore lint/security/noSecrets: this is a pattern, not a secret
export const TEXT_PATTERN = "^[^\\x00-\\x1F]*[^\\s\\x00-\\x1F][^\\x00-\\x1F]*$";
export const LABEL_PATTERN = "^[^,\\x00-\\x1F]*[^\\s,\\x00-\\x1F][^,\\x00-\\x1F]*$";

export const CHAPTER_SIZE_MAX = "1m";
