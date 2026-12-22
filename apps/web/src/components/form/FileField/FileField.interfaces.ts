export interface IFileFieldProps {
  label: string;
  placeholder: string;
  accept: string;
  files: File[];
  onChange: (files: File[]) => void;
}
