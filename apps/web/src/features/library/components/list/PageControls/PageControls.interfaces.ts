export interface IPageControlsProps {
  page: number;
  pageSize: number;
  total: number;
  isPlaceholderData: boolean;
  onPageChange: (page: number, replace?: boolean) => void;
}
