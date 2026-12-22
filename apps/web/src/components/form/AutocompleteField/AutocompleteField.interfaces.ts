import type { ReactNode } from "react";

export interface IAutocompleteFieldBaseProps {
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  addPlaceholder: string;
  options: string[];
  maxLength: number;
  normalize?: (raw: string) => string;
  renderIcon?: (value: string) => ReactNode;
}

export interface ISingleAutocompleteFieldProps extends IAutocompleteFieldBaseProps {
  multiple?: false;
  value: string;
  onChange: (value: string) => void;
}

export interface IMultiAutocompleteFieldProps extends IAutocompleteFieldBaseProps {
  multiple: true;
  value: string[];
  maxItems: number;
  onChange: (value: string[]) => void;
}

export interface IAutocomplete {
  isOpen: boolean;
  draft: string;
  selected: string[];
  options: string[];
  isAtLimit: boolean;
  canAdd: boolean;
  setDraft: (draft: string) => void;
  handleSelect: (option: string) => void;
  handleAdd: () => void;
  handleOpenChange: (nextOpen: boolean, reason: string) => void;
}
