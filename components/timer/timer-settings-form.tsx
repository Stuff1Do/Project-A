"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  DEFAULT_SETTINGS,
  sanitize,
  type TimerSettings,
} from "@/hooks/use-timer-settings"

const FIELDS = [
  { key: "focus", label: "Focus (min)", min: 1, max: 180 },
  { key: "short", label: "Short break (min)", min: 1, max: 60 },
  { key: "long", label: "Long break (min)", min: 1, max: 120 },
  { key: "longEvery", label: "Long break every (sessions)", min: 2, max: 10 },
] as const

type Draft = Record<(typeof FIELDS)[number]["key"], string>

const toDraft = (s: TimerSettings): Draft => ({
  focus: String(s.focus),
  short: String(s.short),
  long: String(s.long),
  longEvery: String(s.longEvery),
})

// An empty field falls back to the default value
const num = (v: string) => (v.trim() === "" ? undefined : Number(v))

export function TimerSettingsForm({
  settings,
  onSave,
  onCancel,
}: {
  settings: TimerSettings
  onSave: (s: TimerSettings) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Draft>(toDraft(settings))
  const [autoStart, setAutoStart] = useState(settings.autoStart)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSave(
      sanitize({
        focus: num(draft.focus),
        short: num(draft.short),
        long: num(draft.long),
        longEvery: num(draft.longEvery),
        autoStart,
      })
    )
  }

  function restoreDefaults() {
    setDraft(toDraft(DEFAULT_SETTINGS))
    setAutoStart(DEFAULT_SETTINGS.autoStart)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.key} className="space-y-1 text-sm">
            <span className="text-muted-foreground">{f.label}</span>
            <Input
              type="number"
              inputMode="numeric"
              min={f.min}
              max={f.max}
              value={draft[f.key]}
              onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
            />
          </label>
        ))}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={autoStart}
          onCheckedChange={(c) => setAutoStart(c === true)}
        />
        Start the next timer automatically
      </label>

      <div className="flex flex-wrap gap-2 pt-2 sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          onClick={restoreDefaults}
          className="sm:mr-auto"
        >
          Restore defaults
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}