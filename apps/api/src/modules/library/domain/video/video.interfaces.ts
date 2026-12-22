import type { ISubtitle } from "#api/modules/library/domain/subtitle/subtitle.interfaces";

export interface IVideoRepository {
  findNames: (slug: string) => Promise<string[]>;
  isUsedElsewhere: (slug: string, names: string[]) => Promise<boolean>;
  replaceSubtitles: (name: string, subtitles: ISubtitle[]) => Promise<void>;
}
