export interface IReviewChoiceProps {
  noLabel: string;
  yesLabel: string;
  isBusy?: boolean | undefined;
  onChoose: (isYes: boolean) => void;
}
