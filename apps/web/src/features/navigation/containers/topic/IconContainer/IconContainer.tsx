import { useSaveTopicIcon } from "@/api/topics/topics.mutations.ts";
import { IconPicker } from "@/features/navigation/components/topic/IconPicker/index.ts";
import type { IIconContainerProps } from "@/features/navigation/containers/topic/IconContainer/IconContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function IconContainer({ topic, onClose }: IIconContainerProps) {
  const { mutate, isPending, error } = useSaveTopicIcon();
  return (
    <IconPicker
      topic={topic}
      error={error && apiErrorMessage(error)}
      isBusy={isPending}
      onPick={(icon) => mutate({ name: topic.name, icon }, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
