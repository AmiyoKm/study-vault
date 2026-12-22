export interface ISearchMatchVideo {
  fileName: string;
  position: number;
  startSeconds: number;
}

export interface ISearchMatch {
  heading: string;
  snippet: string;
  anchor: string;
  video: ISearchMatchVideo | null;
}

export interface ISearchRow {
  itemId: number;
  anchor: string | null;
  heading: string;
  snippet: string;
  startSeconds: number | null;
  videoName: string | null;
  videoPosition: number | null;
}

export interface ISearchRepository {
  findMatches: (expression: string, itemIds: number[]) => Promise<Map<number, ISearchMatch[]>>;
}
