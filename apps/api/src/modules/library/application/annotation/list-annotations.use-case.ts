import type { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import type {
  IAnnotationPage,
  IAnnotationRepository,
} from "#api/modules/library/domain/annotation/annotation.interfaces";
import { toSearchExpression } from "#api/modules/library/domain/search/search.helpers";

export function listAnnotations(dependencies: {
  annotations: Pick<IAnnotationRepository, "findPage">;
}) {
  return ({
    page,
    pageSize,
    itemSlug,
    kind,
    q = "",
  }: {
    page: number;
    pageSize: number;
    itemSlug?: string | undefined;
    kind?: EAnnotationKind | undefined;
    q?: string | undefined;
  }): Promise<IAnnotationPage> =>
    dependencies.annotations.findPage({
      page,
      pageSize,
      itemSlug,
      kind,
      expression: toSearchExpression(q),
    });
}
