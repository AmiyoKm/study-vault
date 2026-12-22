import { UploadIcon } from "lucide-react";
import { useId } from "react";

import { findFileIcon, formatFileSize } from "@/components/form/FileField/FileField.helpers.ts";
import type { IFileFieldProps } from "@/components/form/FileField/FileField.interfaces.ts";
import { Field, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";

export function FileField({
  label,
  placeholder,
  accept,
  files,
  isDisabled,
  onChange,
}: IFileFieldProps) {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="border-input dark:bg-input/30 hover:border-primary hover:bg-accent/40 focus-within:border-ring focus-within:ring-ring/50 relative flex items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-sm transition-colors focus-within:ring-3 has-disabled:pointer-events-none has-disabled:opacity-50">
        <UploadIcon className="text-primary size-4 shrink-0" />
        <span className="font-medium">{placeholder}</span>
        <Input
          id={id}
          type="file"
          multiple={true}
          required={true}
          accept={accept}
          disabled={isDisabled}
          className="absolute inset-0 h-full cursor-pointer opacity-0 disabled:opacity-0"
          onChange={({ target }) => onChange(Array.from(target.files ?? []))}
        />
      </div>
      {files.length > 0 && (
        <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto">
          {files.map(({ name, size }) => {
            const Icon = findFileIcon(name);
            return (
              <li key={name} className="flex items-center gap-2 text-sm">
                <Icon className="text-muted-foreground size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{name}</span>
                <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                  {formatFileSize(size)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Field>
  );
}
