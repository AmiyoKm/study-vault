import type { IChapterHeading } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";

export interface IOutlineLinksProps {
  headings: IChapterHeading[];
  activeAnchor: string;
  onSelect: (id: string) => void;
}
