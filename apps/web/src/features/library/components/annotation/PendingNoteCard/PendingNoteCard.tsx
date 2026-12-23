import { useState } from "react";

import { ANNOTATION_NOTE_MAX } from "@/api/annotations/annotations.constants.ts";
import { Button } from "@/components/ui/button.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import type { IPendingNoteCardProps } from "@/features/library/components/annotation/PendingNoteCard/PendingNoteCard.interfaces.ts";

export function PendingNoteCard({ quote, isCreating, onSave, onCancel }: IPendingNoteCardProps) {
  const [noteDraft, setNoteDraft] = useState("");
  function submit(): void {
    onSave(noteDraft.trim());
  }
  function cancel(): void {
    setNoteDraft("");
    onCancel();
  }
  return (
    <div className="bg-card flex min-w-0 flex-col gap-2 rounded-lg border p-3">
      <blockquote className="bg-muted rounded px-2 py-1 text-xs wrap-break-word">
        {quote}
      </blockquote>
      <Textarea
        value={noteDraft}
        maxLength={ANNOTATION_NOTE_MAX}
        placeholder="Write a note"
        onChange={(event) => setNoteDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            cancel();
          }
        }}
        className="min-h-16 text-xs"
      />
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={cancel}>
          Cancel
        </Button>
        <Button size="xs" disabled={isCreating} onClick={submit}>
          Save
        </Button>
      </div>
    </div>
  );
}
