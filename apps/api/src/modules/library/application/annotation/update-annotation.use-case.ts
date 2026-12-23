import type {
  IAnnotation,
  IAnnotationRepository,
  IAnnotationUpdate,
} from "#api/modules/library/domain/annotation/annotation.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function updateAnnotation(dependencies: {
  annotations: Pick<IAnnotationRepository, "update">;
}) {
  return async (id: number, input: IAnnotationUpdate): Promise<IAnnotation> => {
    const updated = await dependencies.annotations.update(id, input);
    if (!updated) {
      throw new LibraryError(ELibraryErrors.ANNOTATION_NOT_FOUND);
    }
    return updated;
  };
}
