export interface IPendingNoteCardProps {
  quote: string;
  isCreating: boolean;
  onSave: (note: string) => void;
  onCancel: () => void;
}
