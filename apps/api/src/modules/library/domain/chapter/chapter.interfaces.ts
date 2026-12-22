export interface ISectionHeading {
  anchor: string;
  heading: string;
}

export interface IChapterSection extends ISectionHeading {
  body: string;
}

export interface IChapterVideo {
  fileName: string;
  title: string;
}

export interface IChapter {
  html: string;
  sections: IChapterSection[];
  videos: IChapterVideo[];
}

export interface IChapterParser {
  parse: (html: File) => Promise<IChapter>;
}

export interface IChapterRepository {
  findSections: (itemId: number) => Promise<ISectionHeading[]>;
  findSection: (slug: string, anchor: string) => Promise<IChapterSection | undefined>;
}
