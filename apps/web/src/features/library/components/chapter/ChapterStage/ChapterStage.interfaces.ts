import type { ReactNode } from "react";

import type { IChapterHeading } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";

export interface IChapterStageProps {
  outlineId: string;
  readPercent: number;
  showProgressBar: boolean;
  headings: IChapterHeading[];
  activeAnchor: string;
  isOutlineOpen: boolean;
  onSelectHeading: (id: string) => void;
  onCloseOutline: () => void;
  children: ReactNode;
}
