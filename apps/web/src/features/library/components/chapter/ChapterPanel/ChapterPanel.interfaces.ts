import type { RefObject } from "react";

import type { ISelectionRect } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";

export interface IChapterPanelProps {
  selection: ISelectionRect | null;
  isSaving: boolean;
  onHighlight: () => void;
  onNote: () => void;
  onAskAi: () => void;
  frameKey: string;
  frameRef: RefObject<HTMLIFrameElement | null>;
  slug: string;
  title: string;
  onLoad: (chapter: Document | null) => void;
}
