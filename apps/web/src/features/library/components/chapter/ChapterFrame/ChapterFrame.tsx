import { useEffect, useRef } from "react";

import {
  applyTheme,
  chapterUrl,
  followTheme,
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
  onLoad,
  onVideoProgress,
}: IChapterFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const theme = useTheme();
  const url = chapterUrl(slug, hash);

  useEffect(() => applyTheme(frame.current?.contentDocument ?? null, theme), [theme]);

  return (
    // biome-ignore lint/security/useIframeSandbox: chapters are the owner's own files and need scripts and local storage
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: load is not a user interaction
    <iframe
      ref={frame}
      key={`${url}?${video}&${time}`}
      src={url}
      title={title}
      allow="fullscreen"
      className="bg-background size-full"
      onLoad={({ currentTarget: { contentDocument } }) => {
        showVideo(contentDocument, { video, time });
        trackVideos(contentDocument, onVideoProgress);
        followTheme(contentDocument);
        onLoad(contentDocument);
      }}
    />
  );
}
