import type { Task } from "@/hooks/use-tasks"
import { dayKey } from "@/lib/analytics"

type Option = { value: string; label: string }

// What the person has chosen in the filter and sort boxes
export type TaskView = { field: string; range: string; label: string; sort: string }
export const DEFAULT_VIEW: TaskView = { field: "due", range: "all", label: "all", sort: "newest" }

// To add a date field: add a column to the tasks table and the Task type, then one entry here.
// It appears in "Filter by" and in "Sort by" by itself.
export const DATE_FIELDS = [
  { value: "due", label: "Due date", get: (t: Task) => t.due_date },
  { value: "do", label: "Do date", get: (t: Task) => t.do_date },
]

export const RANGE_OPTIONS: Option[] = [
  { value: "all", label: "All dates" },
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Today" },
  { value: "week", label: "Next 7 days" },
  { value: "month", label: "This month" },
  { value: "none", label: "No date" },
]

export const SORT_OPTIONS: Option[] = [
  { value: "newest", label: "Newest added" },
  { value: "oldest", label: "Oldest added" },
  ...DATE_FIELDS.map((f) => ({ value: f.value, label: `${f.label} (soonest first)` })),
  { value: "title", label: "Title (A to Z)" },
]

// "2026-12-05" plus n days, as a local date key
function addDays(key: string, n: number) {
  const d = new Date(`${key}T00:00:00`)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

function matchesRange(task: Task, date: string | null | undefined, range: string, today: string) {
  if (range === "all") return true
  if (range === "none") return !date
  if (!date) return false
  switch (range) {
    case "overdue":
      return date < today && !task.is_done
    case "today":
      return date === today
    case "week":
      return date >= today && date <= addDays(today, 6)
    case "month":
      return date.slice(0, 7) === today.slice(0, 7)
    default:
      return true
  }
}

// Soonest first, and tasks without that date go last
const byDate = (get: (t: Task) => string | null | undefined) => (a: Task, b: Task) => {
  const x = get(a)
  const y = get(b)
  if (x === y) return 0
  if (!x) return 1
  if (!y) return -1
  return x < y ? -1 : 1
}

function comparator(sort: string): (a: Task, b: Task) => number {
  const field = DATE_FIELDS.find((f) => f.value === sort)
  if (field) return byDate(field.get)
  if (sort === "oldest") return (a, b) => a.created_at.localeCompare(b.created_at)
  if (sort === "title") return (a, b) => a.title.localeCompare(b.title)
  return (a, b) => b.created_at.localeCompare(a.created_at) // newest added
}

function matchesLabel(task: Task, label: string) {
  if (label === "all") return true
  if (label === "none") return !task.label_id
  return task.label_id === label
}

export function applyView(tasks: Task[], view: TaskView, today: string) {
  const field = DATE_FIELDS.find((f) => f.value === view.field) ?? DATE_FIELDS[0]
  const shown = tasks
    .filter((t) => matchesRange(t, field.get(t), view.range, today) && matchesLabel(t, view.label))
    .sort(comparator(view.sort))
  // Finished tasks always sink to the bottom (the sort is stable, so the order above is kept)
  return shown.sort((a, b) => Number(a.is_done) - Number(b.is_done))
}

export function activeFilterCount(view: TaskView) {
  return Number(view.range !== "all") + Number(view.label !== "all")
}

// Resets the filters and keeps the chosen sort
export const clearFilters = (view: TaskView): TaskView => ({
  ...view,
  field: DEFAULT_VIEW.field,
  range: DEFAULT_VIEW.range,
  label: DEFAULT_VIEW.label,
})