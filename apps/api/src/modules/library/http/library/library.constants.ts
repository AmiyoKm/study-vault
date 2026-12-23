import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { EHttpStatus } from "#api/shared/http/http.enums";

export const LIBRARY_ERROR_STATUS = {
  [ELibraryErrors.ITEM_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.VIDEO_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.TOPIC_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.FILE_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.FILE_NOT_IN_CHAPTER]: EHttpStatus.UNPROCESSABLE,
  [ELibraryErrors.VIDEO_IN_OTHER_ITEM]: EHttpStatus.CONFLICT,
  [ELibraryErrors.EMPTY_FILE]: EHttpStatus.UNPROCESSABLE,
  [ELibraryErrors.INVALID_FILE_NAME]: EHttpStatus.UNPROCESSABLE,
  [ELibraryErrors.INVALID_LABEL]: EHttpStatus.UNPROCESSABLE,
  [ELibraryErrors.INVALID_RANGE]: EHttpStatus.RANGE_NOT_SATISFIABLE,
  [ELibraryErrors.INVALID_SUBTITLES]: EHttpStatus.UNPROCESSABLE,
  [ELibraryErrors.ANNOTATION_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.CARD_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [ELibraryErrors.CARD_NOT_DUE]: EHttpStatus.CONFLICT,
  [ELibraryErrors.DUPLICATE_CARD]: EHttpStatus.CONFLICT,
  [ELibraryErrors.INVALID_ANNOTATION]: EHttpStatus.UNPROCESSABLE,
} as const;
