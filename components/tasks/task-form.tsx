"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAddTask } from "@/hooks/use-tasks"

export function TaskForm() {
  const [title, setTitle] = useState("")
  const [dueDate, setDueDate] = useState("")
  const addTask = useAddTask()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    addTask.mutate(
      { title: trimmed, due_date: dueDate || null },
      {
        onSuccess: () => {
          setTitle("")
          setDueDate("")
        },
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What do you need to do?"
        className="flex-1"
      />
      <Input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        className="sm:w-40"
      />
      <Button type="submit" disabled={addTask.isPending || !title.trim()}>
        <Plus /> Add
      </Button>
    </form>
  )
}