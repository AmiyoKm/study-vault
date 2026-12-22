export interface IItemFilters {
  q?: string | undefined;
  topic?: string | undefined;
  label?: string | undefined;
  isSaved?: boolean | undefined;
  page?: number | undefined;
}

export interface IItemFields {
  title: string;
  topic: string;
  labels: string[];
}

export interface IItemUpload {
  html: File;
  media: File[];
  fields: IItemFields;
  onFileStart: (fileNumber: number) => void;
}

export interface IItemSave {
  slug: string;
  isSaved: boolean;
}

export interface IItemUpdate {
  slug: string;
  fields: IItemFields;
}
