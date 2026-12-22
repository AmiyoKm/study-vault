import type { IItemFields } from "@/api/items/items.interfaces.ts";

export interface IItemFieldsProps {
  value: IItemFields;
  labelOptions: string[];
  onChange: (fields: IItemFields) => void;
}
