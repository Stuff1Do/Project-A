"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { btnGhost, btnPrimary } from "@/components/landing/shared"
import { DEFAULT_STREAK_RULE, sanitizeRule, type StreakRule } from "@/lib/streak"

const FIELDS = [
  { key: "minutes", label: "Focus minutes in a day", max: 600 },
  { key: "sessions", label: "Focus sessions in a day", max: 20 },
  { key: "tasks", label: "Tasks completed in a day", max: 20 },
] as const

const field =
  "min-h-11 w-full border border-lp-muted/60 bg-lp-page px-4 text-lp-text outline-none [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

type Draft = Record<(typeof FIELDS)[number]["key"], string>

const toDraft = (r: StreakRule): Draft => ({
  minutes: String(r.minutes),
  sessions: String(r.sessions),
  tasks: String(r.tasks),
})

function RuleForm({
  rule,
  onSave,
  onCancel,
}: {
  rule: StreakRule
  onSave: (r: StreakRule) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Draft>(toDraft(rule))
  const [match, setMatch] = useState<StreakRule["match"]>(rule.match)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSave(
      sanitizeRule({
        minutes: Number(draft.minutes || 0),
        sessions: Number(draft.sessions || 0),
        tasks: Number(draft.tasks || 0),
        match,
      })
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`streak-${f.key}`} className="mb-2 block text-sm text-lp-text2">{f.label}</label>
            <input
              id={`streak-${f.key}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={f.max}
              value={draft[f.key]}
              onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              className={field}
            />
          </div>
        ))}
      </div>
      <p className="-mt-2 text-sm text-lp-muted">Set a goal to 0 to leave it out.</p>

      <div>
        <label htmlFor="streak-match" className="mb-2 block text-sm text-lp-text2">
          A day counts when I meet
        </label>
        <div className="relative">
          <select
            id="streak-match"
            value={match}
            onChange={(e) => setMatch(e.target.value as StreakRule["match"])}
            className={`${field} appearance-none pr-10`}
          >
            <option value="any">any one of my goals</option>
            <option value="all">all of my goals</option>
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            setDraft(toDraft(DEFAULT_STREAK_RULE))
            setMatch(DEFAULT_STREAK_RULE.match)
          }}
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

export function StreakRuleDialog({
  open,
  onOpenChange,
  rule,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  rule: StreakRule
  onSave: (r: StreakRule) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-none! bg-lp-alt! p-6 font-lp-mono text-lp-text! ring-0! sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-lp-display text-2xl font-medium text-lp-text!">Streak rules</DialogTitle>
          <DialogDescription className="text-lp-text2!">
            Choose what a day needs to count toward your streak. Your whole history is recounted with the new rule.
          </DialogDescription>
        </DialogHeader>
        <RuleForm
          rule={rule}
          onSave={(next) => {
            onSave(next)
            onOpenChange(false)
          }}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}