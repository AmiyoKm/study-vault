import { CircleAlertIcon } from "lucide-react";
import { useState } from "react";

import { CHAT_MODELS } from "@/api/chat/chat.constants.ts";
import { useChatSession } from "@/api/chat/chat.helpers.ts";
import type { TChatModel } from "@/api/chat/chat.types.ts";
import { Alert, AlertDescription } from "@/components/ui/alert.tsx";
import { ChatComposer } from "@/features/chat/components/composer/ChatComposer/index.ts";
import { SelectionChip } from "@/features/chat/components/composer/SelectionChip/index.ts";
import { readSelection } from "@/features/chat/components/composer/SelectionChip/SelectionChip.helpers.ts";
import { ChatMessages } from "@/features/chat/components/message/ChatMessages/index.ts";
import { findSectionInView } from "@/features/chat/containers/panel/ChatThread/ChatThread.helpers.ts";
import type { IChatThreadProps } from "@/features/chat/containers/panel/ChatThread/ChatThread.interfaces.ts";

export function ChatThread({ slug, initialMessages, chapter }: IChatThreadProps) {
  const [model, setModel] = useState<TChatModel>(CHAT_MODELS[0].value);
  const { messages, error, isBusy, isDisconnected, ask, stop } = useChatSession({
    slug,
    initialMessages,
    readContext: () => ({
      model,
      anchor: findSectionInView(chapter),
      selection: readSelection(chapter),
    }),
  });

  return (
    <div className="flex size-full min-h-0 flex-col">
      <ChatMessages messages={messages} isBusy={isBusy} />
      <div className="flex shrink-0 flex-col gap-2 p-4 pt-0">
        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}
        {isDisconnected && (
          <output className="text-muted-foreground text-xs">Connection lost</output>
        )}
        {chapter && <SelectionChip chapter={chapter} />}
        <ChatComposer
          model={model}
          isBusy={isBusy}
          isDisabled={isDisconnected}
          onModelChange={setModel}
          onSend={ask}
          onStop={stop}
        />
      </div>
    </div>
  );
}
