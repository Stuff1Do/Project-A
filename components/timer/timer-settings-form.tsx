"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { btnGhost, btnPrimary } from "@/components/landing/shared"
import { playChime, unlockAudio } from "@/lib/chime"
import { DEFAULT_SETTINGS, sanitize, type TimerSettings } from "@/hooks/use-timer-settings"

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

const field =
  "min-h-11 w-full border border-lp-muted/60 bg-lp-page px-4 text-lp-text outline-none [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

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
  const [sound, setSound] = useState(settings.sound)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSave(
      sanitize({
        focus: num(draft.focus),
        short: num(draft.short),
        long: num(draft.long),
        longEvery: num(draft.longEvery),
        autoStart,
        sound,
      })
    )
  }

  function restoreDefaults() {
    setDraft(toDraft(DEFAULT_SETTINGS))
    setAutoStart(DEFAULT_SETTINGS.autoStart)
    setSound(DEFAULT_SETTINGS.sound)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`setting-${f.key}`} className="mb-2 block text-sm text-lp-text2">
              {f.label}
            </label>
            <input
              id={`setting-${f.key}`}
              type="number"
              inputMode="numeric"
              min={f.min}
              max={f.max}
              value={draft[f.key]}
              onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              className={field}
            />
          </div>
        ))}
      </div>

      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={autoStart}
          onChange={(e) => setAutoStart(e.target.checked)}
          className="peer sr-only"
        />
        <span className="flex size-6 shrink-0 items-center justify-center border-2 border-lp-muted peer-checked:border-lp-action peer-checked:bg-lp-action peer-checked:[&>svg]:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lp-text">
          <Check className="size-4 text-lp-ink opacity-0" strokeWidth={3} />
        </span>
        Start the next timer automatically
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => setSound(e.target.checked)}
            className="peer sr-only"
          />
          <span className="flex size-6 shrink-0 items-center justify-center border-2 border-lp-muted peer-checked:border-lp-action peer-checked:bg-lp-action peer-checked:[&>svg]:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lp-text">
            <Check className="size-4 text-lp-ink opacity-0" strokeWidth={3} />
          </span>
          Play a sound when a timer ends
        </label>
        <button
          type="button"
          onClick={() => {
            unlockAudio()
            playChime("focus")
          }}
          className="min-h-10 px-2 text-lp-text2 underline underline-offset-4 hover:text-lp-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
        >
          Test sound
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={restoreDefaults}
          className="min-h-11 px-1 text-lp-text2 underline underline-offset-4 hover:text-lp-text sm:mr-auto"
        >
          Restore defaults
        </button>
        <button type="button" onClick={onCancel} className={btnGhost}>Cancel</button>
        <button type="submit" className={btnPrimary}>Save</button>
      </div>
    </form>
  )
}