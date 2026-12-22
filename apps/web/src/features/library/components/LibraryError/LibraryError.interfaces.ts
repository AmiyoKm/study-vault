export interface ILibraryErrorProps {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}
