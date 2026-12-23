import type { TJobStatus } from "@/api/jobs/jobs.types.ts";
import { formatDay } from "@/api/weeks/weeks.helpers.ts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { JOB_STATUS_OPTIONS } from "@/features/plan/components/job/JobCard/JobCard.constants.ts";
import type { IJobCardProps } from "@/features/plan/components/job/JobCard/JobCard.interfaces.ts";

export function JobCard({ job, error, isSaving, onStatusChange }: IJobCardProps) {
  const { url, company, role, place, salary, reason, status, appliedDay } = job;
  return (
    <article className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <a
            href={url}
            target="_blank"
            rel="noopener"
            className="w-fit font-medium wrap-break-word underline-offset-4 hover:underline"
          >
            {role}
          </a>
          <p className="text-muted-foreground text-xs wrap-break-word">
            {company} · {place}
          </p>
        </div>
        <Select<TJobStatus>
          items={JOB_STATUS_OPTIONS}
          value={status}
          disabled={isSaving}
          onValueChange={(next) => next && onStatusChange(next)}
        >
          <SelectTrigger size="sm" aria-label="Status" className="w-28 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="end">
            {JOB_STATUS_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="text-muted-foreground wrap-break-word">{reason}</p>
      <dl className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <div className="flex gap-1">
          <dt>Salary</dt>
          <dd className="text-foreground">{salary ?? "-"}</dd>
        </div>
        {appliedDay && (
          <div className="flex gap-1">
            <dt>Applied</dt>
            <dd className="text-foreground tabular-nums">{formatDay(appliedDay)}</dd>
          </div>
        )}
      </dl>
      {error && (
        <output role="alert" className="text-destructive text-xs">
          {error}
        </output>
      )}
    </article>
  );
}
