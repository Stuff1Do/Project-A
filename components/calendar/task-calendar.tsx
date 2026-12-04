"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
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
  if (task.is_done) return "bg-muted text-muted-foreground line-through"
  if (overdue) return "bg-destructive/15 text-destructive"
  return "bg-primary/15 text-foreground"
}

function dotClass(task: Task, overdue: boolean) {
  if (task.is_done) return "bg-muted-foreground/50"
  if (overdue) return "bg-destructive"
  return "bg-primary"
}

function DayTaskForm({ dateKey }: { dateKey: string }) {
  const [title, setTitle] = useState("")
  const addTask = useAddTask()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    addTask.mutate(
      { title: trimmed, due_date: dateKey },
      { onSuccess: () => setTitle("") }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a task for this day"
        className="flex-1"
      />
      <Button type="submit" disabled={addTask.isPending || !title.trim()}>
        <Plus /> Add
      </Button>
    </form>
  )
}

function CalendarView({ tasks }: { tasks: Task[] }) {
  const [today] = useState(() => new Date())
  const todayKey = dayKey(today)
  const [month, setMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  )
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
    for (const list of byDay.values()) {
      list.sort((a, b) => Number(a.is_done) - Number(b.is_done))
    }
    return { byDay, unscheduled }
  }, [tasks])

  const days = useMemo(() => buildGrid(month), [month])
  const selectedTasks = byDay.get(selectedKey) ?? []

  function shiftMonth(delta: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))
  }

  function select(d: Date) {
    setSelectedKey(dayKey(d))
    // Clicking a greyed-out day from the next/previous month jumps there
    if (d.getMonth() !== month.getMonth()) {
      setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    }
  }

  function goToday() {
    setSelectedKey(todayKey)
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              {month.toLocaleDateString("en", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={goToday}>
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight />
              </Button>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-7 pb-2 text-center text-xs text-muted-foreground">
              {WEEKDAYS.map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 overflow-hidden rounded-md border-b border-r">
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
                    aria-label={d.toLocaleDateString("en", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                    className={cn(
                      "flex h-24 min-w-0 flex-col gap-1 overflow-hidden border-l border-t p-1 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:h-32 sm:p-1.5",
                      !inMonth && "bg-muted/20 text-muted-foreground",
                      isSelected && "bg-primary/10 ring-2 ring-inset ring-primary"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                        isToday && "bg-primary font-semibold text-primary-foreground"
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
                          className={cn(
                            "block truncate rounded px-1.5 py-0.5 text-[11px] leading-tight",
                            chipClass(t, overdue)
                          )}
                        >
                          {t.title}
                        </span>
                      ))}
                      {hidden > 0 && (
                        <span className="px-1 text-[11px] text-muted-foreground">
                          +{hidden} more
                        </span>
                      )}
                    </span>

                    {/* Phones: just dots, since there isn't room for text */}
                    {list.length > 0 && (
                      <span className="flex flex-wrap gap-0.5 sm:hidden">
                        {list.slice(0, 4).map((t) => (
                          <span
                            key={t.id}
                            className={cn("size-1.5 rounded-full", dotClass(t, overdue))}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" /> Due
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-destructive" /> Overdue
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-muted-foreground/50" /> Done
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {toDate(selectedKey).toLocaleDateString("en", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DayTaskForm dateKey={selectedKey} />

          {selectedTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing due on this day.</p>
          ) : (
            <ul className="space-y-2">
              {selectedTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </ul>
          )}

          {unscheduled > 0 && (
            <p className="text-xs text-muted-foreground">
              {unscheduled} task{unscheduled === 1 ? " has" : "s have"} no due
              date and will not appear on the calendar.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function TaskCalendar() {
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) return <Skeleton className="h-[40rem] w-full" />
  if (error) return <p className="text-sm text-destructive">{error.message}</p>

  return <CalendarView tasks={tasks} />
}