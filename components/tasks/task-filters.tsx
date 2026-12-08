"use client"

import { ChevronDown } from "lucide-react"
import { btnGhost } from "@/components/landing/shared"
import { useLabels } from "@/hooks/use-labels"
import {
  DATE_FIELDS,
  RANGE_OPTIONS,
  SORT_OPTIONS,
  activeFilterCount,
  clearFilters,
  type TaskView,
} from "@/lib/task-filters"

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full appearance-none border border-lp-muted/60 bg-lp-page pl-4 pr-10 text-lp-text outline-none [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
    </div>
  )
}

export function TaskFilters({
  view,
  onChange,
  shown,
  total,
}: {
  view: TaskView
  onChange: (view: TaskView) => void
  shown: number
  total: number
}) {
  const active = activeFilterCount(view)
  const set = (patch: Partial<TaskView>) => onChange({ ...view, ...patch })
  const { data: labels } = useLabels()
  const labelOptions = [
    { value: "all", label: "All labels" },
    { value: "none", label: "No label" },
    ...(labels ?? []).map((l) => ({ value: l.id, label: l.name })),
  ]

  return (
    <div className="space-y-4 bg-lp-surface p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[3fr_1fr]">
        <fieldset>
          <legend className="mb-2 text-sm text-lp-text2">Filter by:</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select
              label="Date to filter by"
              value={view.field}
              onChange={(field) => set({ field })}
              options={DATE_FIELDS.map((f) => ({ value: f.value, label: f.label }))}
            />
            <Select label="Date range" value={view.range} onChange={(range) => set({ range })} options={RANGE_OPTIONS} />
            <Select label="Label" value={view.label} onChange={(label) => set({ label })} options={labelOptions} />
          </div>
        </fieldset>

        <div>
          <p aria-hidden="true" className="mb-2 text-sm text-lp-text2">Sort by:</p>
          <Select label="Sort by" value={view.sort} onChange={(sort) => set({ sort })} options={SORT_OPTIONS} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-lp-muted">
          Showing {shown} of {total} task{total === 1 ? "" : "s"}
          {active > 0 && ` with ${active} filter${active === 1 ? "" : "s"} on`}
        </p>
        <button
          type="button"
          onClick={() => onChange(clearFilters(view))}
          disabled={active === 0}
          className={`${btnGhost} disabled:opacity-40`}
        >
          Clear filters
        </button>
      </div>
    </div>
  )
}