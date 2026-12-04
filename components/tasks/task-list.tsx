"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { useTasks } from "@/hooks/use-tasks"
import { TaskItem } from "./task-item"

export function TaskList() {
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    )
  }

  if (error) {
    // eslint-disable-next-line react/no-unescaped-entities
    return <p className="text-sm text-destructive">Couldn't load your tasks.</p>
  }

  if (tasks.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No tasks yet. Add your first one above.
      </p>
    )
  }

  const open = tasks.filter((t) => !t.is_done)
  const done = tasks.filter((t) => t.is_done)

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground">
          To do ({open.length})
        </h2>
        <ul className="space-y-2">
          {open.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      </section>

      {done.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">
            Done ({done.length})
          </h2>
          <ul className="space-y-2">
            {done.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}