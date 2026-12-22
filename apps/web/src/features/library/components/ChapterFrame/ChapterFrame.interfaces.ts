export interface IVideoTarget {
  video?: string | undefined;
  time?: number | undefined;
}

export interface IChapterFrameProps extends IVideoTarget {
  slug: string;
  title: string;
  hash: string;
}
