"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { useDeleteTask, useToggleTask, type Task } from "@/hooks/use-tasks"

export function TaskItem({ task }: { task: Task }) {
  const toggle = useToggleTask()
  const remove = useDeleteTask()

  return (
    <li className="flex items-center gap-3 rounded-md border p-3">
      <Checkbox
        checked={task.is_done}
        onCheckedChange={(checked) =>
          toggle.mutate({ id: task.id, is_done: checked === true })
        }
        aria-label={`Mark "${task.title}" as done`}
      />

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm",
            task.is_done && "text-muted-foreground line-through"
          )}
        >
          {task.title}
        </p>
        {task.due_date && (
          <p className="text-xs text-muted-foreground">
            Due{" "}
            {new Date(task.due_date + "T00:00:00").toLocaleDateString("en", {
              month: "short",
              day: "numeric",
            })}
          </p>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => remove.mutate(task.id)}
        disabled={remove.isPending}
        aria-label="Delete task"
      >
        <Trash2 />
      </Button>
    </li>
  )
}