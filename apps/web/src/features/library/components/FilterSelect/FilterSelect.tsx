import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select.tsx";
import { withCurrentOption } from "@/features/library/components/FilterSelect/FilterSelect.helpers.ts";
import type { IFilterSelectProps } from "@/features/library/components/FilterSelect/FilterSelect.interfaces.ts";

export function FilterSelect({ label, allLabel, value, options, onChange }: IFilterSelectProps) {
  return (
    <NativeSelect
      className="w-full"
      aria-label={label}
      value={value}
      onChange={({ target }) => onChange(target.value)}
    >
      <NativeSelectOption value="">{allLabel}</NativeSelectOption>
      {withCurrentOption(options, value).map((option) => (
        <NativeSelectOption key={option} value={option}>
          {option}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
