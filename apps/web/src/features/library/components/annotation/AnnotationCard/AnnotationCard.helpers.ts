import { useState } from "react";

export function useNoteEditor(initialNote: string, onSave: (note: string) => void) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(initialNote);
  function startEdit(): void {
    setDraft(initialNote);
    setIsEditing(true);
  }
  function cancelEdit(): void {
    setDraft(initialNote);
    setIsEditing(false);
  }
  function submitEdit(): void {
    onSave(draft.trim());
    setIsEditing(false);
  }
  return { isEditing, draft, setDraft, startEdit, cancelEdit, submitEdit };
}
