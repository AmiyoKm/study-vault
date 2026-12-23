import { libraryReader } from "#api/modules/library/library.module";
import type { ILessonLibrary } from "#api/modules/plan/domain/block/block.interfaces";

export const lessonLibrary: ILessonLibrary = {
  ensureExists: async (slug) => {
    await libraryReader.readOutline(slug);
  },
};
