import { useSubscribe } from "@/api/push/push.mutations.ts";
import { useCanSubscribe, usePushKey } from "@/api/push/push.queries.ts";
import { PushButton } from "@/features/plan/components/push/PushButton/index.ts";

export function PushContainer() {
  const { data: canSubscribe = false } = useCanSubscribe();
  const { data: key } = usePushKey();
  const { mutate, error, isPending } = useSubscribe();
  const publicKey = key?.publicKey;
  if (!(canSubscribe && publicKey)) {
    return null;
  }
  return (
    <PushButton
      error={error?.message ?? null}
      isSaving={isPending}
      onClick={() => mutate(publicKey)}
    />
  );
}
