import type {
  IChapterOutline,
  ISection,
} from "#api/modules/chat/domain/library/library.interfaces";

export interface IReaderContext {
  outline: IChapterOutline;
  section: ISection | undefined;
  selection: string;
  askedAt: string;
}

export interface IQuestion {
  slug: string;
  anchor: string;
  selection: string;
  askedAt: string;
}
