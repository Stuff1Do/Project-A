"use client"

import { Check, Timer, Trash2 } from "lucide-react"
import { useLabels } from "@/hooks/use-labels"
import { useTimerTask } from "@/hooks/use-timer-task"
import { useDeleteTask, useToggleTask, type Task } from "@/hooks/use-tasks"
import { dayKey } from "@/lib/analytics"

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

export function TaskItem({ task }: { task: Task }) {
  const toggle = useToggleTask()
  const remove = useDeleteTask()
  const { data: labels } = useLabels()
  const { taskId, setTaskId } = useTimerTask()
  const onTimer = taskId === task.id
  const label = labels?.find((l) => l.id === task.label_id)

  const overdue = !task.is_done && !!task.due_date && task.due_date < dayKey(new Date())
  const due =
    task.due_date &&
    new Date(`${task.due_date}T00:00:00`).toLocaleDateString("en", { month: "short", day: "numeric" })
  const doDay =
    task.do_date &&
    new Date(`${task.do_date}T00:00:00`).toLocaleDateString("en", { month: "short", day: "numeric" })

  return (
    <li className="flex items-center gap-4 bg-lp-surface px-4 py-3 sm:px-5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.is_done}
        aria-label={`Mark "${task.title}" as done`}
        onClick={() => toggle.mutate({ id: task.id, is_done: !task.is_done })}
        className={`flex size-6 shrink-0 items-center justify-center border-2 transition-colors ${focus} ${
          task.is_done ? "border-lp-action bg-lp-action text-lp-ink" : "border-lp-muted hover:bg-white/10"
        }`}
      >
        {task.is_done && <Check className="size-4" strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate ${task.is_done ? "text-lp-muted line-through" : "text-lp-text"}`}>{task.title}</p>
        {(due || doDay || label) && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-lp-muted">
            {label && (
              <span className="border border-lp-muted/60 px-2 text-xs text-lp-text2">{label.name}</span>
            )}
            {doDay && <span>Do {doDay}</span>}
            {due && (
              <span className={overdue ? "text-red-300" : ""}>
                {overdue ? "Overdue, was due" : "Due"} {due}
              </span>
            )}
          </p>
        )}
      </div>

      {!task.is_done && (
        <button
          type="button"
          onClick={() => setTaskId(onTimer ? null : task.id)}
          aria-pressed={onTimer}
          aria-label={onTimer ? `Remove "${task.title}" from the timer` : `Add "${task.title}" to the timer`}
          className={`flex h-10 shrink-0 items-center gap-2 px-3 text-sm transition-colors ${focus} ${
            onTimer ? "bg-lp-action text-lp-ink" : "text-lp-text2 hover:bg-white/10 hover:text-lp-text"
          }`}
        >
          <Timer className="size-4" />
          <span className="hidden sm:inline">{onTimer ? "On timer" : "Add to timer"}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => remove.mutate(task.id)}
        disabled={remove.isPending}
        aria-label={`Delete "${task.title}"`}
        className={`flex size-10 shrink-0 items-center justify-center text-lp-text2 hover:bg-white/10 hover:text-lp-text disabled:opacity-50 ${focus}`}
      >
        <Trash2 className="size-4" />
      </button>
    </li>
  )
}