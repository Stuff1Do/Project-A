"use client"

import { useState } from "react"
import { ChevronDown, Plus } from "lucide-react"
import { btnPrimary } from "@/components/landing/shared"
import { useAddLabel, useLabels } from "@/hooks/use-labels"
import { useAddTask } from "@/hooks/use-tasks"

const NEW = "__new__"

const field =
  "min-h-11 w-full border border-lp-muted/60 bg-lp-page px-4 text-lp-text outline-none [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

export function TaskForm() {
  const [title, setTitle] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [doDate, setDoDate] = useState("")
  const [labelChoice, setLabelChoice] = useState("") // "" means no label
  const [newLabel, setNewLabel] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const addTask = useAddTask()
  const addLabel = useAddLabel()
  const { data: labels } = useLabels()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    setSaving(true)
    setError("")
    try {
      let labelId: string | null = labelChoice && labelChoice !== NEW ? labelChoice : null

      const name = newLabel.trim()
      if (labelChoice === NEW && name) {
        // Reuse a label with the same name instead of making a duplicate
        const existing = labels?.find((l) => l.name.toLowerCase() === name.toLowerCase())
        labelId = existing ? existing.id : (await addLabel.mutateAsync(name)).id
      }

      await addTask.mutateAsync({
        title: trimmed,
        due_date: dueDate || null,
        do_date: doDate || null,
        label_id: labelId,
      })

      setTitle("")
      setDueDate("")
      setDoDate("")
      setNewLabel("")
      // Keep the label picked, so several tasks for one course are quick to add
      setLabelChoice(labelId ?? "")
    } catch (err) {
      setError((err as { message?: string })?.message ?? "Could not add the task.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-lp-alt p-5 sm:p-6">
      <h2 className="mb-4 font-lp-display text-2xl font-medium">Add a task</h2>

      <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
        <div className="sm:col-span-3">
          <label htmlFor="task-title" className="mb-2 block text-sm text-lp-text2">Task</label>
          <input id="task-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className={field} />
        </div>

        <div>
          <label htmlFor="task-due" className="mb-2 block text-sm text-lp-text2">Due date</label>
          <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="task-do" className="mb-2 block text-sm text-lp-text2">Do date</label>
          <input id="task-do" type="date" value={doDate} onChange={(e) => setDoDate(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="task-label" className="mb-2 block text-sm text-lp-text2">Label</label>
          <div className="relative">
            <select
              id="task-label"
              value={labelChoice}
              onChange={(e) => setLabelChoice(e.target.value)}
              className={`${field} appearance-none pr-10`}
            >
              <option value="">No label</option>
              {labels?.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
              <option value={NEW}>+ New label...</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
          </div>
        </div>

        {labelChoice === NEW && (
          <div className="sm:col-span-3">
            <label htmlFor="task-new-label" className="mb-2 block text-sm text-lp-text2">
              New label name
            </label>
            <input
              id="task-new-label"
              value={newLabel}
              maxLength={40}
              onChange={(e) => setNewLabel(e.target.value)}
              className={field}
            />
          </div>
        )}

        <div className="sm:col-span-3">
          <button type="submit" disabled={saving || !title.trim()} className={`${btnPrimary} gap-2 disabled:opacity-50`}>
            <Plus className="size-4" /> Add task
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </form>
  )
}