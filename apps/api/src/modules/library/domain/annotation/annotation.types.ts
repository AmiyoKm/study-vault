import type { IAnnotation } from "#api/modules/library/domain/annotation/annotation.interfaces";

export type TAnnotationCreateResult =
  | { status: "created"; annotation: IAnnotation }
  | { status: "item-not-found" }
  | { status: "video-not-found" };
