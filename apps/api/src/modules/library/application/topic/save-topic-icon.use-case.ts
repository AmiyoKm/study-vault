import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import type { ITopicIconRequest } from "#api/modules/library/domain/topic/topic.interfaces";

export async function saveTopicIcon(
  { topics }: Pick<ILibrary, "topics">,
  request: ITopicIconRequest,
): Promise<void> {
  const isSaved = await topics.saveIcon(request);
  if (!isSaved) {
    throw new LibraryError(ELibraryErrors.TOPIC_NOT_FOUND);
  }
}
