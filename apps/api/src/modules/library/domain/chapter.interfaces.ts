export interface IChapterSection {
  anchor: string;
  heading: string;
  body: string;
}

export interface IChapter {
  html: string;
  sections: IChapterSection[];
  videoNames: string[];
}
