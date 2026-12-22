import type { IItemFields } from "@/api/items/items.interfaces.ts";
import type { ITopic } from "@/api/topics/topics.interfaces.ts";

export interface IItemFieldsProps {
  value: IItemFields;
  topicOptions: ITopic[];
  labelOptions: string[];
  onChange: (fields: IItemFields) => void;
}
