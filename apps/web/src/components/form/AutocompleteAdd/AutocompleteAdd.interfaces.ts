export interface IAutocompleteAddProps {
  draft: string;
  label: string;
  maxLength: number;
  canAdd: boolean;
  isAtLimit: boolean;
  onDraftChange: (draft: string) => void;
  onAdd: () => void;
}
