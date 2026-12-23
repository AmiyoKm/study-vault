import {
  ANNOTATION_NOTE_MAX as API_ANNOTATION_NOTE_MAX,
  ANNOTATION_PAGE_SIZE_DEFAULT as API_ANNOTATION_PAGE_SIZE_DEFAULT,
  ANNOTATION_PAGE_SIZE_MAX as API_ANNOTATION_PAGE_SIZE_MAX,
} from "@study-vault/api/library/annotation-constants";
import { EAnnotationKind } from "@study-vault/api/library/annotations";

export const ANNOTATION_NOTE_MAX = API_ANNOTATION_NOTE_MAX;
export const ANNOTATION_PAGE_SIZE = API_ANNOTATION_PAGE_SIZE_DEFAULT;
export const ANNOTATION_PAGE_SIZE_MAX = API_ANNOTATION_PAGE_SIZE_MAX;

export const ANNOTATION_KIND = {
  HIGHLIGHT: EAnnotationKind.HIGHLIGHT,
  BOOKMARK: EAnnotationKind.BOOKMARK,
} as const;
