import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { useState } from "react";

import { QUESTION_MAX_LENGTH } from "@/api/chat/chat.constants.ts";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group.tsx";
import { isSendKey } from "@/features/chat/components/composer/ChatComposer/ChatComposer.helpers.ts";
import type { IChatComposerProps } from "@/features/chat/components/composer/ChatComposer/ChatComposer.interfaces.ts";
import { ModelSelect } from "@/features/chat/components/composer/ModelSelect/index.ts";

export function ChatComposer({
  model,
  isBusy,
  isDisabled,
  onModelChange,
  onSend,
  onStop,
}: IChatComposerProps) {
  const [draft, setDraft] = useState("");
  const question = draft.trim();
  const canSend = question !== "" && !isBusy && !isDisabled;

  function handleSend() {
    if (!canSend) {
      return;
    }
    onSend(question);
    setDraft("");
  }

  return (
    <InputGroup>
      <InputGroupTextarea
        value={draft}
        aria-label="Question"
        placeholder="Ask a question"
        maxLength={QUESTION_MAX_LENGTH}
        className="max-h-40"
        onChange={({ target }) => setDraft(target.value)}
        onKeyDown={(event) => {
          if (isSendKey(event.nativeEvent)) {
            event.preventDefault();
            handleSend();
          }
        }}
      />
      <InputGroupAddon align="block-end" className="justify-between">
        <ModelSelect value={model} onChange={onModelChange} />
        {isBusy && (
          <InputGroupButton
            variant="default"
            size="icon-sm"
            aria-label="Stop"
            onClick={() => onStop()}
          >
            <SquareIcon />
          </InputGroupButton>
        )}
        {!isBusy && (
          <InputGroupButton
            variant="default"
            size="icon-sm"
            aria-label="Send"
            disabled={!canSend}
            onClick={handleSend}
          >
            <ArrowUpIcon />
          </InputGroupButton>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}
