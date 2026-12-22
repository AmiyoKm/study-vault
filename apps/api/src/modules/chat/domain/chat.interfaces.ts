export interface ILibraryMatch {
  title: string;
  heading: string;
  text: string;
  slug: string;
  anchor: string;
  link: string;
}

export interface ISectionHeading {
  anchor: string;
  heading: string;
}

export interface ISection extends ISectionHeading {
  body: string;
}

export interface IChapterOutline {
  title: string;
  slug: string;
  sections: ISectionHeading[];
}

export interface IChatLibrary {
  findOutline: (slug: string) => Promise<IChapterOutline>;
  findSection: (slug: string, anchor: string) => Promise<ISection | undefined>;
  search: (query: string) => Promise<ILibraryMatch[]>;
}

export interface IWebResult {
  title: string;
  url: string;
  text: string;
  publishedDate: string | null;
}

export interface IWebSearch {
  search: (query: string) => Promise<IWebResult[]>;
}

export interface IReaderContext {
  outline: IChapterOutline;
  section: ISection | undefined;
  selection: string;
}

export interface IQuestion {
  slug: string;
  anchor: string;
  selection: string;
}
