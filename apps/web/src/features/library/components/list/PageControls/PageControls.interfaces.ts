export interface IPageControlsProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number, replace?: boolean) => void;
}
