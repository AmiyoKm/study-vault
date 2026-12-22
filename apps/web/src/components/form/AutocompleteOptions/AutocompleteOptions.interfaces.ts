import type { ReactNode } from "react";

export interface IAutocompleteOptionsProps {
  options: string[];
  selected: string[];
  multiple: boolean;
  atLimit: boolean;
  renderIcon: ((value: string) => ReactNode) | undefined;
  onSelect: (value: string) => void;
}
