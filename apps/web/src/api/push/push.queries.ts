import { useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { canSubscribe } from "@/api/push/push.helpers.ts";
import { pushKeys } from "@/api/push/push.keys.ts";

export function usePushKey() {
  return useQuery({
    queryKey: pushKeys.key,
    queryFn: ({ signal }) => ensureOk(api["push-subscriptions"].key.get({ fetch: { signal } })),
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useCanSubscribe() {
  return useQuery({ queryKey: pushKeys.subscription, queryFn: canSubscribe });
}
