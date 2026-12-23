export interface IHighlightItem {
  id: number;
  kind: string;
  anchor: string;
  quote: string;
}

export interface IActiveVideo {
  fileName: string;
  currentTime: number;
}

export interface ISelectionRect {
  quote: string;
  anchor: string;
  top: number;
  left: number;
}

export interface IShortcutTargetLike {
  tagName?: string | undefined;
  isContentEditable?: boolean | undefined;
}

export interface IShortcutEventLike {
  key: string;
  metaKey?: boolean | undefined;
  ctrlKey?: boolean | undefined;
  altKey?: boolean | undefined;
  shiftKey?: boolean | undefined;
  target: EventTarget | IShortcutTargetLike | null;
  preventDefault: () => void;
}
