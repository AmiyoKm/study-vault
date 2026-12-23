import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { weekKeys } from "@/api/weeks/weeks.keys.ts";
import type { TBlock, TBlockChange } from "@/api/weeks/weeks.types.ts";

export function useChangeBlock(id: TBlock["id"]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: TBlockChange) => ensureDone(api.blocks({ id }).patch(change)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: weekKeys.current }),
  });
}
