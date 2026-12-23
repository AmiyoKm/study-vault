export interface IReviewEndProps {
  correctCount: number;
  cardCount: number;
  hasMore: boolean;
  isLoading: boolean;
  onContinue: () => void;
}
