export interface IItem {
  id: number;
  slug: string;
  title: string;
  topic: string;
  day: number | null;
}

export interface IItemPageRequest {
  page: number;
  pageSize: number;
}

export interface IItemPage extends IItemPageRequest {
  items: IItem[];
  total: number;
}

export interface IItemRepository {
  findPage: (request: IItemPageRequest) => Promise<IItem[]>;
  count: () => Promise<number>;
}
