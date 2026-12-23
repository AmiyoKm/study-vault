import { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import type { IAnnotationCreate } from "#api/modules/library/domain/annotation/annotation.interfaces";

export function isValidAnnotationInput(input: IAnnotationCreate): boolean {
  if (input.kind === EAnnotationKind.HIGHLIGHT) {
    return (
      input.quote.trim().length > 0 && input.videoName === null && input.timestampSeconds === null
    );
  }
  return (
    input.videoName !== null &&
    input.videoName.trim().length > 0 &&
    input.timestampSeconds !== null &&
    Number.isInteger(input.timestampSeconds) &&
    input.timestampSeconds >= 0
  );
}
