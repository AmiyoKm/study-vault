import { t } from "elysia";

import {
  MEDIA_NAME_PATTERN,
  MEDIA_SIZE_MAX,
} from "#api/modules/library/domain/item/item.constants";
import {
  FILE_NAME_MAX_LENGTH,
  VIDEO_NAME_PATTERN,
} from "#api/modules/library/http/file/file.constants";
import { itemParams } from "#api/modules/library/http/item/item.model";

export const fileParams = t.Composite([
  itemParams,
  t.Object({ name: t.String({ maxLength: FILE_NAME_MAX_LENGTH, pattern: MEDIA_NAME_PATTERN }) }),
]);

export const fileHeaders = t.Object({
  "content-length": t.Integer({ minimum: 1, maximum: MEDIA_SIZE_MAX }),
});

export const videoParams = t.Object({
  name: t.String({ maxLength: FILE_NAME_MAX_LENGTH, pattern: VIDEO_NAME_PATTERN }),
});
