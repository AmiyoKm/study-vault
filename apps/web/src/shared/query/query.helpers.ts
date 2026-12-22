import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { isRetryable, isSessionExpired } from "@/shared/http/http.helpers.ts";
import { MAX_RETRIES } from "@/shared/query/query.constants.ts";

function openLoginWhenExpired(error: unknown): void {
  if (isSessionExpired(error)) {
    globalThis.location.reload();
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: openLoginWhenExpired }),
    mutationCache: new MutationCache({ onError: openLoginWhenExpired }),
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => failureCount < MAX_RETRIES && isRetryable(error),
      },
    },
  });
}
