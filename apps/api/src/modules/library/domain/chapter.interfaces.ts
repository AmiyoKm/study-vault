export interface ISectionHeading {
  anchor: string;
  heading: string;
}

export interface IChapterSection extends ISectionHeading {
  body: string;
}

export interface IChapter {
  html: string;
  sections: IChapterSection[];
  videoNames: string[];
}
