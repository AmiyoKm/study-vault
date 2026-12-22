import { chapterUrl } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import type { IChapterFrameProps } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";

export function ChapterFrame({ frameRef, slug, title, onLoad }: IChapterFrameProps) {
  return (
    // biome-ignore lint/security/useIframeSandbox: chapters are the owner's own files and need scripts and local storage
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: load is not a user interaction
    <iframe
      ref={frameRef}
      key={slug}
      src={chapterUrl(slug)}
      title={title}
      allow="fullscreen"
      className="bg-background size-full"
      onLoad={({ currentTarget: { contentDocument } }) => onLoad(contentDocument)}
    />
  );
}
