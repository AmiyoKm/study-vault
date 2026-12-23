export interface ILaterMenuProps {
  days: string[];
  isDisabled: boolean;
  onSelect: (day: string) => void;
}
