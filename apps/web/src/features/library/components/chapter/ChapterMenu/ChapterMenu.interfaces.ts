export interface IChapterMenuProps {
  isSaved: boolean;
  isCompleted: boolean;
  onSaveToggle: () => void;
  onCompleteToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}
