import type { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import type { TAnnotationCreateResult } from "#api/modules/library/domain/annotation/annotation.types";

export interface IAnnotation {
  id: number;
  itemSlug: string;
  itemTitle: string;
  itemTopic: string;
  videoName: string | null;
  videoPosition: number | null;
  kind: EAnnotationKind;
  anchor: string;
  timestampSeconds: number | null;
  quote: string;
  note: string;
  createdAt: number;
  updatedAt: number;
}

export interface IAnnotationCreate {
  kind: EAnnotationKind;
  anchor: string;
  videoName: string | null;
  timestampSeconds: number | null;
  quote: string;
  note: string;
}

export interface IAnnotationUpdate {
  note: string;
}

export interface IAnnotationPageRequest {
  page: number;
  pageSize: number;
  itemSlug?: string | undefined;
  kind?: EAnnotationKind | undefined;
  expression: string;
}

export interface IAnnotationPage {
  annotations: IAnnotation[];
  page: number;
  pageSize: number;
  total: number;
}

export interface IAnnotationRepository {
  findPage: (request: IAnnotationPageRequest) => Promise<IAnnotationPage>;
  create: (itemSlug: string, input: IAnnotationCreate) => Promise<TAnnotationCreateResult>;
  update: (id: number, input: IAnnotationUpdate) => Promise<IAnnotation | null>;
  remove: (id: number) => Promise<boolean>;
}
