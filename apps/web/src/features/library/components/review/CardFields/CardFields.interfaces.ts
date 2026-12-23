import type { TCardText } from "@/api/cards/cards.types.ts";

export interface ICardFieldsProps {
  value: TCardText;
  onChange: (value: TCardText) => void;
}
