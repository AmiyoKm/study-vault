import type { ReactNode } from "react";

export interface IAutocompleteTagsProps {
  id: string;
  labelId: string;
  values: string[];
  placeholder: string;
  renderIcon: ((value: string) => ReactNode) | undefined;
  onRemove: (value: string) => void;
}
