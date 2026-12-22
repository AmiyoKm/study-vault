export interface IItemFilters {
  q?: string | undefined;
  topic?: string | undefined;
  day?: number | undefined;
  label?: string | undefined;
  page?: number | undefined;
}

export interface IItemFields {
  title: string;
  topic: string;
  day: number | null;
  labels: string[];
}

export interface IItemUpload {
  html: File;
  media: File[];
  fields: IItemFields;
  onFileStart: (fileNumber: number) => void;
}

export interface IItemUpdate {
  slug: string;
  fields: IItemFields;
}
