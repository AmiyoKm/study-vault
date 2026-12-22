import {
  chapterUrl,
  showVideo,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import type { IChapterFrameProps } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";

export function ChapterFrame({ slug, title, hash, video, time, onLoad }: IChapterFrameProps) {
  const url = chapterUrl(slug, hash);
  return (
    // biome-ignore lint/security/useIframeSandbox: chapters are the owner's own files and need scripts and local storage
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: load is not a user interaction
    <iframe
      key={`${url}?${video}&${time}`}
      src={url}
      title={title}
      allow="fullscreen"
      className="bg-background size-full"
      onLoad={({ currentTarget: { contentDocument } }) => {
        showVideo(contentDocument, { video, time });
        onLoad(contentDocument);
      }}
    />
  );
}
