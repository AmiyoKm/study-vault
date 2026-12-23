import { useChangeBlock } from "@/api/weeks/weeks.mutations.ts";
import { BlockCard } from "@/features/plan/components/block/BlockCard/index.ts";
import type { IBlockContainerProps } from "@/features/plan/containers/block/BlockContainer/BlockContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function BlockContainer({ block, laterDays }: IBlockContainerProps) {
  const { mutate, error, isPending } = useChangeBlock(block.id);
  const submit = useSingleSubmit(mutate);
  return (
    <BlockCard
      block={block}
      laterDays={laterDays}
      error={error && apiErrorMessage(error)}
      isSaving={isPending}
      onChange={submit}
    />
  );
}
