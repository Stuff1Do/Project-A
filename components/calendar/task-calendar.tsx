"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { btnGhost, btnPrimary } from "@/components/landing/shared"
import { TaskItem } from "@/components/tasks/task-item"
import { useAddTask, useTasks, type Task } from "@/hooks/use-tasks"
import { dayKey } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MAX_CHIPS = 3 // tasks shown inside a day before "+N more"

// "2026-12-04" -> local Date (the time part avoids a UTC date shift)
const toDate = (key: string) => new Date(`${key}T00:00:00`)

// Always 6 weeks (42 days) so the calendar height never jumps between months
function buildGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

function chipClass(task: Task, overdue: boolean) {
  if (task.is_done) return "bg-lp-inset text-lp-muted line-through"
  if (overdue) return "bg-red-400/25 text-red-200"
  return "bg-lp-alt text-lp-text"
}

function dotClass(task: Task, overdue: boolean) {
  if (task.is_done) return "bg-lp-muted/60"
  if (overdue) return "bg-red-300"
  return "bg-lp-text"
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
const iconButton = `flex size-11 items-center justify-center border border-lp-text2 transition-colors hover:bg-white/10 ${focus}`
const field =
  "min-h-11 w-full border border-lp-muted/60 bg-lp-page px-4 text-lp-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

function DayTaskForm({ dateKey }: { dateKey: string }) {
  const [title, setTitle] = useState("")
  const addTask = useAddTask()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    addTask.mutate({ title: trimmed, due_date: dateKey }, { onSuccess: () => setTitle("") })
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="day-task" className="mb-2 block text-sm text-lp-text2">Add a task for this day</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="day-task" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className={`${field} flex-1`} />
        <button type="submit" disabled={addTask.isPending || !title.trim()} className={`${btnPrimary} gap-2 disabled:opacity-50`}>
          <Plus className="size-4" /> Add
        </button>
      </div>
    </form>
  )
}

function CalendarView({ tasks }: { tasks: Task[] }) {
  const [today] = useState(() => new Date())
  const todayKey = dayKey(today)
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedKey, setSelectedKey] = useState(todayKey)

  const { byDay, unscheduled } = useMemo(() => {
    const byDay = new Map<string, Task[]>()
    let unscheduled = 0
    for (const t of tasks) {
      if (!t.due_date) {
        unscheduled++
        continue
      }
      byDay.set(t.due_date, [...(byDay.get(t.due_date) ?? []), t])
    }
    // Open tasks first, finished ones last
    for (const list of byDay.values()) list.sort((a, b) => Number(a.is_done) - Number(b.is_done))
    return { byDay, unscheduled }
  }, [tasks])

  const days = useMemo(() => buildGrid(month), [month])
  const selectedTasks = byDay.get(selectedKey) ?? []

  function shiftMonth(delta: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))
  }

  function select(d: Date) {
    setSelectedKey(dayKey(d))
    // Clicking a faded day from the next or previous month jumps there
    if (d.getMonth() !== month.getMonth()) setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
  }

  function goToday() {
    setSelectedKey(todayKey)
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1))
  }

  return (
    <div className="space-y-8">
      <section aria-label="Month" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-lp-display text-3xl font-medium tracking-tight">
            {month.toLocaleDateString("en", { month: "long", year: "numeric" })}
          </h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={goToday} className={btnGhost}>Today</button>
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className={iconButton}>
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className={iconButton}>
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-7 pb-2 text-center text-sm text-lp-muted">
            {WEEKDAYS.map((w) => <div key={w}>{w}</div>)}
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden">
            {days.map((d) => {
              const key = dayKey(d)
              const list = byDay.get(key) ?? []
              const inMonth = d.getMonth() === month.getMonth()
              const isToday = key === todayKey
              const isSelected = key === selectedKey
              const overdue = key < todayKey
              const hidden = list.length - MAX_CHIPS

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => select(d)}
                  aria-pressed={isSelected}
                  aria-label={d.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
                  className={cn(
                    "flex h-24 min-w-0 flex-col gap-1 overflow-hidden p-1 text-left outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lp-text sm:h-32 sm:p-1.5",
                    inMonth ? "bg-lp-surface" : "bg-lp-inset text-lp-muted",
                    isSelected && "bg-lp-alt ring-2 ring-inset ring-lp-text"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center text-xs",
                      isToday && "bg-lp-action font-semibold text-lp-ink"
                    )}
                  >
                    {d.getDate()}
                  </span>

                  {/* Tablet and desktop: task names inside the day */}
                  <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                    {list.slice(0, MAX_CHIPS).map((t) => (
                      <span
                        key={t.id}
                        title={t.title}
                        className={cn("block truncate px-1.5 py-0.5 text-[11px] leading-tight", chipClass(t, overdue))}
                      >
                        {t.title}
                      </span>
                    ))}
                    {hidden > 0 && <span className="px-1 text-[11px] text-lp-muted">+{hidden} more</span>}
                  </span>

                  {/* Phones: just dots, since there is no room for text */}
                  {list.length > 0 && (
                    <span className="flex flex-wrap gap-0.5 sm:hidden">
                      {list.slice(0, 4).map((t) => (
                        <span key={t.id} className={cn("size-1.5 rounded-full", dotClass(t, overdue))} />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-lp-muted">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-lp-text" /> Due</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-red-300" /> Overdue</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-lp-muted/60" /> Done</span>
        </div>
      </section>

      <section aria-labelledby="day-title" className="space-y-5 bg-lp-alt p-5 sm:p-6">
        <h2 id="day-title" className="font-lp-display text-2xl font-medium">
          {toDate(selectedKey).toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
        </h2>

        <DayTaskForm dateKey={selectedKey} />

        {selectedTasks.length === 0 ? (
          <p className="text-lp-text2">Nothing due on this day.</p>
        ) : (
          <ul className="grid gap-2">
            {selectedTasks.map((task) => <TaskItem key={task.id} task={task} />)}
          </ul>
        )}

        {unscheduled > 0 && (
          <p className="text-sm text-lp-muted">
            {unscheduled} task{unscheduled === 1 ? " has" : "s have"} no due date and will not appear on the calendar.
          </p>
        )}
      </section>
    </div>
  )
}

export function TaskCalendar() {
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) return <div className="h-[40rem] animate-pulse bg-lp-surface" aria-busy="true" />
  if (error) return <p role="alert" className="text-red-300">{error.message}</p>

  return <CalendarView tasks={tasks} />
}