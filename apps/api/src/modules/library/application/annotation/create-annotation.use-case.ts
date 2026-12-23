import { isValidAnnotationInput } from "#api/modules/library/domain/annotation/annotation.helpers";
import type {
  IAnnotation,
  IAnnotationCreate,
  IAnnotationRepository,
} from "#api/modules/library/domain/annotation/annotation.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function createAnnotation(dependencies: {
  annotations: Pick<IAnnotationRepository, "create">;
}) {
  return async (slug: string, input: IAnnotationCreate): Promise<IAnnotation> => {
    if (!isValidAnnotationInput(input)) {
      throw new LibraryError(ELibraryErrors.INVALID_ANNOTATION);
    }
    const result = await dependencies.annotations.create(slug, input);
    if (result.status === "item-not-found") {
      throw new LibraryError(ELibraryErrors.ITEM_NOT_FOUND);
    }
    if (result.status === "video-not-found") {
      throw new LibraryError(ELibraryErrors.VIDEO_NOT_FOUND);
    }
    return result.annotation;
  };
}
