export interface IFileFieldProps {
  label: string;
  placeholder: string;
  accept: string;
  files: File[];
  isDisabled: boolean;
  onChange: (files: File[]) => void;
}
