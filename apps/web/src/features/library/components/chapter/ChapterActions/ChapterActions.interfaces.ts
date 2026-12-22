export interface IChapterActionsProps {
  isSaved: boolean;
  isCompleted: boolean;
  hasHeadings: boolean;
  isOutlineOpen: boolean;
  outlineId: string;
  isChatOpen: boolean;
  onSaveToggle: () => void;
  onCompleteToggle: () => void;
  onOutlineToggle: () => void;
  onChatToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}
