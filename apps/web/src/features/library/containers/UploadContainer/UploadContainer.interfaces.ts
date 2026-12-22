export interface IUploadContainerProps {
  onClose: () => void;
}

export interface IUploadFiles {
  html: File | undefined;
  media: File[];
}
