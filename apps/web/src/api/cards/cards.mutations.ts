import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ignoreAnswered } from "@/api/cards/cards.helpers.ts";
import { cardKeys } from "@/api/cards/cards.keys.ts";
import type { TCardAnswer, TCardUpdate } from "@/api/cards/cards.types.ts";
import { ensureDone, ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";

export function useAnswerCard() {
  return useMutation({
    networkMode: "always",
    mutationFn: async ({ id, ...answer }: TCardAnswer) => {
      try {
        await ensureDone(api.cards({ id }).answer.put(answer));
      } catch (error) {
        ignoreAnswered(error);
      }
    },
  });
}

export function useUpdateCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...text }: TCardUpdate) => ensureOk(api.cards({ id }).patch(text)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cardKeys.lists }),
  });
}

export function useDeleteCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ensureDone(api.cards({ id }).delete()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cardKeys.lists }),
  });
}
