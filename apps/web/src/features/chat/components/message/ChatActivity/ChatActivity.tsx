import { CheckIcon, CircleAlertIcon } from "lucide-react";

import { Spinner } from "@/components/ui/spinner.tsx";
import { EActivityStates } from "@/features/chat/components/message/ChatActivity/ChatActivity.enums.ts";
import type { IChatActivityProps } from "@/features/chat/components/message/ChatActivity/ChatActivity.interfaces.ts";

export function ChatActivity({ label, detail, state }: IChatActivityProps) {
  return (
    <p className="text-muted-foreground flex items-center gap-2 text-xs">
      {state === EActivityStates.RUNNING && <Spinner className="size-3" />}
      {state === EActivityStates.DONE && <CheckIcon className="size-3 shrink-0" />}
      {state === EActivityStates.FAILED && (
        <CircleAlertIcon aria-label="Failed" className="text-destructive size-3 shrink-0" />
      )}
      <span className="truncate">{[label, detail].filter(Boolean).join(": ")}</span>
    </p>
  );
}
