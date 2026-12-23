import type { ANNOTATION_KIND } from "@/api/annotations/annotations.constants.ts";
import type { api } from "@/api/client/index.ts";

export type TAnnotationKind = (typeof ANNOTATION_KIND)[keyof typeof ANNOTATION_KIND];

export type TAnnotationPage = NonNullable<Awaited<ReturnType<typeof api.annotations.get>>["data"]>;

export type TAnnotation = TAnnotationPage["annotations"][number];

export type TAnnotationCreate = Parameters<
  ReturnType<typeof api.items>["annotations"]["post"]
>[0] & { slug: string };

export type TAnnotationUpdate = Pick<TAnnotation, "id" | "note">;
