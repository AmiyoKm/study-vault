export interface IDeleteDialogProps {
  title: string;
  description: string;
  error: string | null;
  isBusy: boolean;
  onDelete: () => void;
  onClose: () => void;
}
