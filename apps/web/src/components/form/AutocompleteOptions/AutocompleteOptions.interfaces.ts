import type { ReactNode } from "react";

export interface IAutocompleteOptionsProps {
  options: string[];
  selected: string[];
  searchPlaceholder: string;
  isMultiple: boolean;
  isAtLimit: boolean;
  renderIcon: ((value: string) => ReactNode) | undefined;
  onSelect: (value: string) => void;
}
