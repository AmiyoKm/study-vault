export const HIGHLIGHT_STYLE_ATTR = "data-study-vault-highlights";
export const HIGHLIGHT_ID_ATTR = "data-annotation-id";
export const HIGHLIGHT_ACTIVE_ATTR = "data-active";
export const POPOVER_HALF_WIDTH_PX = 140;
export const POPOVER_HEIGHT_PX = 44;
export const POPOVER_MARGIN_PX = 8;
export const SKIP_HIGHLIGHT_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "CODE",
  "PRE",
  "MARK",
  "SVG",
  "VIDEO",
  "BUTTON",
  "A",
  "TEXTAREA",
  "INPUT",
]);
export const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
export const BOOKMARK_KEY = "b";
export const VIDEO_URL_SUFFIX_PATTERN = /[?#]/u;
export const HIGHLIGHT_CSS = `
mark[${HIGHLIGHT_ID_ATTR}] {
  background: rgba(167, 139, 250, 0.30);
  color: inherit;
  border-radius: 3px;
  padding: 0 2px;
  cursor: pointer;
}
mark[${HIGHLIGHT_ID_ATTR}]:hover,
mark[${HIGHLIGHT_ID_ATTR}][${HIGHLIGHT_ACTIVE_ATTR}="true"] {
  background: rgba(167, 139, 250, 0.55);
  outline: 2px solid rgb(139, 92, 246);
}
`;
