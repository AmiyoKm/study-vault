import type { IAnnotationRepository } from "#api/modules/library/domain/annotation/annotation.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function deleteAnnotation(dependencies: {
  annotations: Pick<IAnnotationRepository, "remove">;
}) {
  return async (id: number): Promise<void> => {
    const deleted = await dependencies.annotations.remove(id);
    if (!deleted) {
      throw new LibraryError(ELibraryErrors.ANNOTATION_NOT_FOUND);
    }
  };
}
