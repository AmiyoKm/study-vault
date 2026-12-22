import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { useVisitItem } from "@/api/items/items.mutations.ts";
import { isChapterDocument } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import type { IChapterFrameState } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.interfaces.ts";

export function useNavigationCount(): number {
  const router = useRouter();
  const [count, setCount] = useState(0);

  useEffect(
    () => router.subscribe("onResolved", () => setCount((previous) => previous + 1)),
    [router],
  );

  return count;
}

export function useChapterFrame(slug: string): IChapterFrameState {
  const [chapter, setChapter] = useState<Document | null>(null);
  const [failedSlug, setFailedSlug] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const visitedSlug = useRef<string | null>(null);
  const { mutate: visit } = useVisitItem();

  function handleLoad(loaded: Document | null) {
    if (!isChapterDocument(loaded)) {
      setChapter(null);
      setFailedSlug(slug);
      return;
    }
    setFailedSlug(null);
    setChapter(loaded);
    if (visitedSlug.current !== slug) {
      visitedSlug.current = slug;
      visit(slug);
    }
  }

  function retry() {
    setFailedSlug(null);
    setAttempt((previous) => previous + 1);
  }

  return { chapter, attempt, hasFailed: failedSlug === slug, handleLoad, retry };
}
