import { CHAT_MODELS } from "@/api/chat/chat.constants.ts";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import type { IModelSelectProps } from "@/features/chat/components/composer/ModelSelect/ModelSelect.interfaces.ts";

export function ModelSelect({ value, onChange }: IModelSelectProps) {
  return (
    <Select items={CHAT_MODELS} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger size="sm" aria-label="Model">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} side="top" align="start">
        <SelectGroup>
          {CHAT_MODELS.map((model) => (
            <SelectItem key={model.value} value={model.value}>
              {model.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
