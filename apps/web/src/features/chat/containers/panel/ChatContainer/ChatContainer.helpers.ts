import { useState } from "react";

import { CHAT_MODELS } from "@/api/chat/chat.constants.ts";
import type { TChatModel } from "@/api/chat/chat.types.ts";
import { EComposerKeys } from "@/features/chat/containers/panel/ChatContainer/ChatContainer.enums.ts";
import type { IComposer } from "@/features/chat/containers/panel/ChatContainer/ChatContainer.interfaces.ts";

function composerKey(key: EComposerKeys, slug: string): string {
  return `${key}:${slug}`;
}

function toChatModel(value: string | null): TChatModel {
  return (CHAT_MODELS.find((model) => model.value === value) ?? CHAT_MODELS[0]).value;
}

export function useComposer(slug: string): IComposer {
  const draftKey = composerKey(EComposerKeys.DRAFT, slug);
  const modelKey = composerKey(EComposerKeys.MODEL, slug);
  const [draft, setDraft] = useState(() => sessionStorage.getItem(draftKey) ?? "");
  const [model, setModel] = useState(() => toChatModel(sessionStorage.getItem(modelKey)));

  function changeDraft(nextDraft: string) {
    sessionStorage.setItem(draftKey, nextDraft);
    setDraft(nextDraft);
  }

  function changeModel(nextModel: TChatModel) {
    sessionStorage.setItem(modelKey, nextModel);
    setModel(nextModel);
  }

  return { draft, model, changeDraft, changeModel };
}
