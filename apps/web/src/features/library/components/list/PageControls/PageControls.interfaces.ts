export interface IPageControlsProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}
