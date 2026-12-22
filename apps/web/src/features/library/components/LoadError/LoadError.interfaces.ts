export interface ILoadErrorProps {
  title: string;
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}
