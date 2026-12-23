import { ANNOTATION_KIND } from "@/api/annotations/annotations.constants.ts";
import {
  BOOKMARK_KEY,
  EDITABLE_TAGS,
  HIGHLIGHT_ACTIVE_ATTR,
  HIGHLIGHT_CSS,
  HIGHLIGHT_ID_ATTR,
  HIGHLIGHT_STYLE_ATTR,
  POPOVER_HALF_WIDTH_PX,
  POPOVER_HEIGHT_PX,
  POPOVER_MARGIN_PX,
  SKIP_HIGHLIGHT_TAGS,
  VIDEO_URL_SUFFIX_PATTERN,
} from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.constants.ts";
import type {
  IActiveVideo,
  IHighlightItem,
  ISelectionRect,
  IShortcutEventLike,
  IShortcutTargetLike,
} from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";
import { SECTION_SELECTOR } from "@/shared/chapter-reading/chapter-reading.constants.ts";
import { decodeText } from "@/shared/url-params/url-params.helpers.ts";

function isElementNode(node: Node | EventTarget | null): node is Element {
  return (
    node !== null &&
    typeof node === "object" &&
    "nodeType" in node &&
    node.nodeType === Node.ELEMENT_NODE
  );
}

function isTextNode(node: Node | null): node is Text {
  return node !== null && node.nodeType === Node.TEXT_NODE;
}

function isSkippedElement(node: Node | null): boolean {
  let current: Node | null = node;
  while (current) {
    if (isElementNode(current) && SKIP_HIGHLIGHT_TAGS.has(current.tagName.toUpperCase())) {
      return true;
    }
    current = current.parentNode;
  }
  return false;
}

function collectTextNodes(chapter: Document): Text[] {
  const { body } = chapter;
  if (!body) {
    return [];
  }
  const nodes: Text[] = [];
  const walker = chapter.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  let next = walker.nextNode();
  while (next) {
    if (isTextNode(next) && !isSkippedElement(next.parentNode)) {
      nodes.push(next);
    }
    next = walker.nextNode();
  }
  return nodes;
}

function ensureHighlightStyle(chapter: Document): void {
  const { head } = chapter;
  if (!head || head.querySelector(`style[${HIGHLIGHT_STYLE_ATTR}]`)) {
    return;
  }
  const style = chapter.createElement("style");
  style.setAttribute(HIGHLIGHT_STYLE_ATTR, "");
  style.textContent = HIGHLIGHT_CSS;
  head.appendChild(style);
}

function unwrapHighlights(chapter: Document): void {
  const marks = chapter.querySelectorAll(`mark[${HIGHLIGHT_ID_ATTR}]`);
  for (const mark of marks) {
    const parent = mark.parentNode;
    if (parent) {
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
      parent.normalize();
    }
  }
}

function splitMatchStart(node: Text, index: number): Text {
  if (index > 0) {
    return node.splitText(index);
  }
  return node;
}

function wrapMatchInNode(chapter: Document, node: Text, item: IHighlightItem): boolean {
  const { quote, id: annotationId } = item;
  const text = node.textContent ?? "";
  const index = text.indexOf(quote);
  if (index === -1) {
    return false;
  }
  const matchedNode = splitMatchStart(node, index);
  if ((matchedNode.textContent?.length ?? 0) > quote.length) {
    matchedNode.splitText(quote.length);
  }
  const mark = chapter.createElement("mark");
  mark.setAttribute(HIGHLIGHT_ID_ATTR, String(annotationId));
  matchedNode.parentNode?.insertBefore(mark, matchedNode);
  mark.appendChild(matchedNode);
  return true;
}

function isFollowingNode(heading: Element, target: Node): boolean {
  const position = heading.compareDocumentPosition(target);
  const disconnected = Boolean(position & Node.DOCUMENT_POSITION_DISCONNECTED);
  return !disconnected && Boolean(position & Node.DOCUMENT_POSITION_FOLLOWING);
}

function findHeadingElement(chapter: Document, anchor: string): Element | null {
  if (!anchor) {
    return null;
  }
  const headings = chapter.querySelectorAll(SECTION_SELECTOR);
  for (const heading of headings) {
    if (heading.id === anchor) {
      return heading;
    }
  }
  return null;
}

function findNodeMatch(chapter: Document, item: IHighlightItem): boolean {
  const nodes = collectTextNodes(chapter);
  const heading = findHeadingElement(chapter, item.anchor);
  if (heading) {
    for (const node of nodes) {
      if (isFollowingNode(heading, node) && wrapMatchInNode(chapter, node, item)) {
        return true;
      }
    }
  }
  for (const node of nodes) {
    if (wrapMatchInNode(chapter, node, item)) {
      return true;
    }
  }
  return false;
}

function hasTagName(
  target: EventTarget | IShortcutTargetLike | null,
): target is IShortcutTargetLike {
  return (
    target !== null &&
    typeof target === "object" &&
    ("tagName" in target || "isContentEditable" in target)
  );
}

function isEditableTarget(target: EventTarget | IShortcutTargetLike | null): boolean {
  if (!hasTagName(target)) {
    return false;
  }
  if (target.isContentEditable) {
    return true;
  }
  return typeof target.tagName === "string" && EDITABLE_TAGS.has(target.tagName.toUpperCase());
}

function readVideoFileName(video: HTMLVideoElement): string {
  const source = video.currentSrc || video.src;
  if (!source) {
    return "";
  }
  const fileName =
    source.slice(source.lastIndexOf("/") + 1).split(VIDEO_URL_SUFFIX_PATTERN)[0] ?? "";
  return decodeText(fileName);
}

function pickVideoElement(
  chapter: Document,
  lastVideo?: HTMLVideoElement | null,
): HTMLVideoElement | null {
  if (lastVideo && chapter.contains(lastVideo)) {
    return lastVideo;
  }
  return chapter.querySelector("video");
}

function shouldHandleBookmarkKey(event: IShortcutEventLike): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
    return false;
  }
  if (isEditableTarget(event.target) || typeof event.key !== "string") {
    return false;
  }
  return event.key.toLowerCase() === BOOKMARK_KEY;
}

function findSelectionAnchor(chapter: Document, range: Range): string {
  const headings = Array.from(chapter.querySelectorAll(SECTION_SELECTOR));
  const candidate = headings.findLast(
    (heading) =>
      isFollowingNode(heading, range.startContainer) || heading.contains(range.startContainer),
  );
  return candidate?.id ?? "";
}

function resolvePopoverTop(rect: DOMRect, frameHeight: number): number {
  const above = rect.top - POPOVER_HEIGHT_PX - POPOVER_MARGIN_PX;
  if (above >= POPOVER_MARGIN_PX) {
    return Math.min(above, frameHeight - POPOVER_HEIGHT_PX);
  }
  const below = rect.bottom + POPOVER_MARGIN_PX;
  return Math.max(POPOVER_MARGIN_PX, Math.min(below, frameHeight - POPOVER_HEIGHT_PX));
}

export function readSelectionPopover(
  chapter: Document | null,
  frameRect: { width: number; height: number },
): ISelectionRect | null {
  if (!chapter) {
    return null;
  }
  const selection = chapter.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return null;
  }
  const quote = selection.toString().trim();
  if (!quote) {
    return null;
  }
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  if ((rect.width === 0 && rect.height === 0) || rect.bottom < 0 || rect.top > frameRect.height) {
    return null;
  }
  const top = resolvePopoverTop(rect, frameRect.height);
  const maxLeft = Math.max(
    POPOVER_MARGIN_PX,
    frameRect.width - POPOVER_HALF_WIDTH_PX * 2 - POPOVER_MARGIN_PX,
  );
  const left = Math.max(
    POPOVER_MARGIN_PX,
    Math.min(rect.left + rect.width / 2 - POPOVER_HALF_WIDTH_PX, maxLeft),
  );
  return { quote, anchor: findSelectionAnchor(chapter, range), top, left };
}

export function setActiveHighlight(chapter: Document | null, activeId: number | null): void {
  if (!chapter) {
    return;
  }
  const marks = chapter.querySelectorAll(`mark[${HIGHLIGHT_ID_ATTR}]`);
  for (const mark of marks) {
    const isActive = activeId !== null && mark.getAttribute(HIGHLIGHT_ID_ATTR) === String(activeId);
    if (isActive) {
      mark.setAttribute(HIGHLIGHT_ACTIVE_ATTR, "true");
    }
    if (!isActive) {
      mark.removeAttribute(HIGHLIGHT_ACTIVE_ATTR);
    }
  }
}

export function applyHighlights(
  chapter: Document | null,
  annotations: IHighlightItem[],
  onSelectAnnotation: (id: number) => void,
): () => void {
  if (!chapter) {
    return () => undefined;
  }
  ensureHighlightStyle(chapter);
  unwrapHighlights(chapter);
  for (const item of annotations) {
    if (item.kind === ANNOTATION_KIND.HIGHLIGHT && item.quote.trim().length > 0) {
      findNodeMatch(chapter, item);
    }
  }
  function handleClick(event: MouseEvent): void {
    const { target } = event;
    if (!isElementNode(target)) {
      return;
    }
    const mark = target.closest(`mark[${HIGHLIGHT_ID_ATTR}]`);
    const rawId = mark?.getAttribute(HIGHLIGHT_ID_ATTR);
    if (!rawId) {
      return;
    }
    const parsedId = Number(rawId);
    if (Number.isInteger(parsedId) && parsedId > 0) {
      onSelectAnnotation(parsedId);
    }
  }
  chapter.addEventListener("click", handleClick);
  return () => chapter.removeEventListener("click", handleClick);
}

export function scrollToHighlight(chapter: Document | null, id: number): boolean {
  const mark = chapter?.querySelector(`mark[${HIGHLIGHT_ID_ATTR}="${id}"]`);
  if (!mark) {
    return false;
  }
  mark.scrollIntoView({ behavior: "smooth", block: "center" });
  return true;
}

export function findActiveVideo(
  chapter: Document | null,
  lastVideo?: HTMLVideoElement | null,
): IActiveVideo | null {
  if (!chapter) {
    return null;
  }
  const video = pickVideoElement(chapter, lastVideo);
  if (!video) {
    return null;
  }
  const fileName = readVideoFileName(video);
  if (!fileName) {
    return null;
  }
  return { fileName, currentTime: Math.max(0, Math.floor(video.currentTime)) };
}

export function bindBookmarkShortcut(chapter: Document | null, onBookmark: () => void): () => void {
  function handleKeyDown(event: KeyboardEvent): void {
    if (!shouldHandleBookmarkKey(event)) {
      return;
    }
    event.preventDefault();
    onBookmark();
  }
  globalThis.addEventListener("keydown", handleKeyDown);
  chapter?.defaultView?.addEventListener("keydown", handleKeyDown);
  return () => {
    globalThis.removeEventListener("keydown", handleKeyDown);
    chapter?.defaultView?.removeEventListener("keydown", handleKeyDown);
  };
}
