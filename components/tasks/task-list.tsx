"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { btnGhost } from "@/components/landing/shared"
import { useTasks } from "@/hooks/use-tasks"
import { dayKey } from "@/lib/analytics"
import { DEFAULT_VIEW, applyView, clearFilters, type TaskView } from "@/lib/task-filters"
import { TaskFilters } from "./task-filters"
import { TaskItem } from "./task-item"

export function TaskList() {
  const [today] = useState(() => dayKey(new Date()))
  const [view, setView] = useState<TaskView>(DEFAULT_VIEW)
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) {
    return (
      <div className="grid gap-2" aria-busy="true">
        {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse bg-lp-surface" />)}
      </div>
    )
  }
  if (error) return <p role="alert" className="text-red-300">{error.message}</p>

  if (tasks.length === 0) {
    return <p className="bg-lp-inset px-5 py-6 text-lp-text2">No tasks yet. Add your first one above.</p>
  }

  const visible = applyView(tasks, view, today)
  const open = visible.filter((t) => !t.is_done)
  const done = visible.filter((t) => t.is_done)

  return (
    <div className="space-y-4">
      <TaskFilters view={view} onChange={setView} shown={visible.length} total={tasks.length} />

      {visible.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-lp-inset px-5 py-6">
          <p className="text-lp-text2">No tasks match these filters.</p>
          <button type="button" onClick={() => setView(clearFilters(view))} className={btnGhost}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {open.length > 0 ? (
            <ul className="grid gap-2">
              {open.map((task) => <TaskItem key={task.id} task={task} />)}
            </ul>
          ) : (
            <p className="bg-lp-inset px-5 py-6 text-lp-text2">Nothing left to do.</p>
          )}

          {/* Finished tasks collect here, closed until you open it */}
          {done.length > 0 && (
            <details className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 bg-lp-surface px-5 py-3 font-lp-display text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text [&::-webkit-details-marker]:hidden">
                <span>Done ({done.length})</span>
                <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-2 grid gap-2">
                {done.map((task) => <TaskItem key={task.id} task={task} />)}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  )
}