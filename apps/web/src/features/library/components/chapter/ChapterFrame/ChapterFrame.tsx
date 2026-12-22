import { useEffect, useRef } from "react";

import {
  applyTheme,
  chapterUrl,
  followTheme,
  isChapterDocument,
  isSystemDark,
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
  navigationCount,
  onLoad,
  onVideoProgress,
}: IChapterFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const wasDarkAtLoad = useRef(false);
  const theme = useTheme();
  const url = chapterUrl(slug);

  useEffect(
    () => applyTheme(frame.current?.contentDocument ?? null, theme, wasDarkAtLoad.current),
    [theme],
  );

  useEffect(() => {
    const chapter = frame.current?.contentDocument ?? null;
    if (navigationCount === 0 || !isChapterDocument(chapter)) {
      return;
    }
    if (!video) {
      showSection(chapter, hash);
      return;
    }
    showVideo(chapter, { video, time });
  }, [hash, video, time, navigationCount]);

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
          wasDarkAtLoad.current = isSystemDark(contentDocument);
          followTheme(contentDocument, wasDarkAtLoad.current);
        }
        onLoad(contentDocument);
      }}
    />
  );
}
