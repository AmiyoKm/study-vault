import { useMutation, useQueryClient } from "@tanstack/react-query";

import { subscribe } from "@/api/push/push.helpers.ts";
import { pushKeys } from "@/api/push/push.keys.ts";

export function useSubscribe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: subscribe,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pushKeys.subscription }),
  });
}
