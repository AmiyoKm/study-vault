import type { ReactNode } from "react";

export interface IAutocompleteOptionProps {
  option: string;
  icon: ReactNode;
  isMultiple: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: (value: string) => void;
}
