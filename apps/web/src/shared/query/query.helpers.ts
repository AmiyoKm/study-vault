import { QueryCache, QueryClient, type UseMutateFunction } from "@tanstack/react-query";
import { useRef } from "react";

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
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => failureCount < MAX_RETRIES && isRetryable(error),
      },
    },
  });
}

export function useSingleSubmit<TData, TVariables, TContext>(
  mutate: UseMutateFunction<TData, Error, TVariables, TContext>,
  onSuccess?: (variables: TVariables) => void,
): (variables: TVariables) => void {
  const isSubmitting = useRef<boolean>(false);

  function handleSettled() {
    isSubmitting.current = false;
  }

  return (variables) => {
    if (isSubmitting.current) {
      return;
    }
    isSubmitting.current = true;
    mutate(variables, { onSuccess: () => onSuccess?.(variables), onSettled: handleSettled });
  };
}
