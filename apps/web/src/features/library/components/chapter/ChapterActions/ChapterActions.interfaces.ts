export interface IChapterActionsProps {
  isSaved: boolean;
  isChatOpen: boolean;
  onSaveToggle: () => void;
  onChatToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}
