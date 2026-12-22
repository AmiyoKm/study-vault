import { useMutation } from "@tanstack/react-query";

import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import type { IVideoProgress } from "@/shared/video/video.interfaces.ts";

export function useSaveVideoProgress() {
  return useMutation({
    mutationFn: ({ fileName, resumeSeconds, durationSeconds }: IVideoProgress) =>
      ensureDone(
        api
          .videos({ name: fileName })
          .progress.put({ resumeSeconds, durationSeconds }, { fetch: { keepalive: true } }),
      ),
  });
}
