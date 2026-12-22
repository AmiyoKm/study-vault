export interface IWebResult {
  title: string;
  url: string;
  text: string;
  publishedDate: string | null;
}

export interface IWebSearch {
  search: (query: string) => Promise<IWebResult[]>;
}
