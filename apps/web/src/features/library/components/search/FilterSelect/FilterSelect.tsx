import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { withCurrentOption } from "@/features/library/components/search/FilterSelect/FilterSelect.helpers.ts";
import type { IFilterSelectProps } from "@/features/library/components/search/FilterSelect/FilterSelect.interfaces.ts";

export function FilterSelect({ label, allLabel, value, options, onChange }: IFilterSelectProps) {
  return (
    <Select value={value || null} onValueChange={(next) => onChange(next ?? "")}>
      <SelectTrigger className="w-full" aria-label={label}>
        <SelectValue placeholder={allLabel} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          <SelectItem value={null}>{allLabel}</SelectItem>
          {withCurrentOption(options, value).map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
