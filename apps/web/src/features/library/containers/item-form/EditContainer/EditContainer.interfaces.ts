import type { IItemFields } from "@/api/items/items.interfaces.ts";

export interface IEditContainerProps {
  slug: string;
  fields: IItemFields;
  onClose: () => void;
}
