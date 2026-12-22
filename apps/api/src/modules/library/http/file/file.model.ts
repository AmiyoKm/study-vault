import { t } from "elysia";

import {
  FILE_NAME_MAX_LENGTH,
  FILE_NAME_PATTERN,
  FILE_SIZE_MAX,
  VIDEO_NAME_PATTERN,
} from "#api/modules/library/http/file/file.constants";
import { itemParams } from "#api/modules/library/http/item/item.model";

export const fileParams = t.Composite([
  itemParams,
  t.Object({ name: t.String({ maxLength: FILE_NAME_MAX_LENGTH, pattern: FILE_NAME_PATTERN }) }),
]);

export const fileHeaders = t.Object({
  "content-length": t.Integer({ minimum: 1, maximum: FILE_SIZE_MAX }),
});

export const videoParams = t.Object({
  name: t.String({ maxLength: FILE_NAME_MAX_LENGTH, pattern: VIDEO_NAME_PATTERN }),
});
