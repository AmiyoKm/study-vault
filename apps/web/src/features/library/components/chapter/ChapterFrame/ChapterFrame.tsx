import { useEffect, useRef } from "react";

import {
  applyTheme,
  chapterUrl,
  followTheme,
  isChapterDocument,
  showSection,
  showVideo,
  trackVideos,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import type { IChapterFrameProps } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";
import { useTheme } from "@/shared/theme/theme.helpers.ts";

export function ChapterFrame({
  slug,
  title,
  hash,
  video,
  time,
  navigationKey,
  onLoad,
  onVideoProgress,
}: IChapterFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const theme = useTheme();
  const url = chapterUrl(slug);

  useEffect(() => applyTheme(frame.current?.contentDocument ?? null, theme), [theme]);

  useEffect(() => {
    const chapter = frame.current?.contentDocument ?? null;
    if (!isChapterDocument(chapter) || (navigationKey === "" && !hash && !video)) {
      return;
    }
    if (!video) {
      showSection(chapter, hash);
      return;
    }
    showVideo(chapter, { video, time });
  }, [hash, video, time, navigationKey]);

  return (
    // biome-ignore lint/security/useIframeSandbox: chapters are the owner's own files and need scripts and local storage
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: load is not a user interaction
    <iframe
      ref={frame}
      key={slug}
      src={url}
      title={title}
      allow="fullscreen"
      className="bg-background size-full"
      onLoad={({ currentTarget: { contentDocument } }) => {
        if (isChapterDocument(contentDocument)) {
          if (video) {
            showVideo(contentDocument, { video, time });
          }
          if (!video && hash) {
            showSection(contentDocument, hash);
          }
          trackVideos(contentDocument, onVideoProgress);
          followTheme(contentDocument);
        }
        onLoad(contentDocument);
      }}
    />
  );
}
