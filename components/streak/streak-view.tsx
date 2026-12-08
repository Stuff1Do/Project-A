"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, Flame, Settings } from "lucide-react"
import { btnPrimary } from "@/components/landing/shared"
import { useStudySessions, type StudySession } from "@/hooks/use-study-sessions"
import { useStreakRule } from "@/hooks/use-streak-rule"
import { useTasks, type Task } from "@/hooks/use-tasks"
import { heatmapCells, lastDays } from "@/lib/analytics"
import { describeRule, qualifyingDays, streakFromDays } from "@/lib/streak"
import { StreakRuleDialog } from "./streak-rule-dialog"
import { cn } from "@/lib/utils"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

// Heatmap shading by minutes studied that day
function level(minutes: number) {
  if (minutes === 0) return "bg-lp-inset"
  if (minutes < 25) return "bg-lp-action/30"
  if (minutes < 50) return "bg-lp-action/55"
  if (minutes < 100) return "bg-lp-action/80"
  return "bg-lp-action"
}

const factClass =
  "grid items-center gap-2 bg-lp-inset px-5 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:px-6 sm:py-5"
const factNumber =
  "font-lp-display text-5xl font-medium leading-none tracking-tight tabular-nums sm:text-center sm:text-[56px]"

function StreakContent({ sessions, tasks }: { sessions: StudySession[]; tasks: Task[] }) {
  const [now] = useState(() => new Date())

  const { rule, save } = useStreakRule()
  const [editing, setEditing] = useState(false)
  const days = qualifyingDays(sessions, tasks, rule)
  const stats = streakFromDays(days, now)
  const week = lastDays(sessions, 7, now)
  const cells = heatmapCells(sessions, 17, now)

  const message = stats.studiedToday
    ? "You have met today's goal. Your streak is safe."
    : stats.current > 0
      ? "Study today to keep your streak alive."
      : "Meet today's goal to start a streak."

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
        <section aria-label="Current streak" className="flex flex-col justify-between gap-8 bg-lp-alt p-5 sm:p-8">
          <Flame
            aria-hidden="true"
            className={cn("size-10", stats.current > 0 ? "text-lp-text" : "text-lp-muted/50")}
          />
          <div>
            <p className="font-lp-display text-[clamp(88px,13vw,176px)] font-medium leading-none tracking-tight tabular-nums">
              {stats.current}
            </p>
            <p className="mt-3 text-lp-text2">day{stats.current === 1 ? "" : "s"} in a row</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-lp-text2">{message}</p>
            {!stats.studiedToday && (
              <Link href="/timer" className={btnPrimary}>Start a session</Link>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-lp-muted">
            <p>{describeRule(rule)}</p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex min-h-10 items-center gap-2 px-2 text-lp-text2 underline underline-offset-4 hover:text-lp-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
            >
              <Settings className="size-4" aria-hidden="true" /> Change streak rules
            </button>
          </div>
        </section>

        <dl aria-label="Streak totals" className="grid gap-2 lg:grid-rows-2">
          <div className={factClass}>
            <dt className={factNumber}>{stats.longest}</dt>
            <dd className="text-[15px] leading-snug text-lp-text2">
              {stats.longest === 1 ? "day is" : "days is"} your longest streak
            </dd>
          </div>
          <div className={factClass}>
            <dt className={factNumber}>{stats.activeDays}</dt>
            <dd className="text-[15px] leading-snug text-lp-text2">
              {plural(stats.activeDays, "day")} met your goal in total
            </dd>
          </div>
        </dl>
      </div>

      <section aria-labelledby="week-title" className="bg-lp-surface p-5 sm:p-6">
        <h2 id="week-title" className="mb-5 font-lp-display text-2xl font-medium">Last 7 days</h2>
        <div className="flex justify-between gap-1 sm:justify-start sm:gap-6">
          {week.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-2">
              <div
                title={`${d.minutes} min`}
                className={cn(
                  "flex size-10 items-center justify-center",
                  days.has(d.key) ? "bg-lp-action text-lp-ink" : "bg-lp-inset text-transparent",
                  d.isToday && "ring-2 ring-lp-text ring-offset-2 ring-offset-lp-surface"
                )}
              >
                <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                <span className="sr-only">{days.has(d.key) ? "goal met" : "goal not met"}</span>
              </div>
              <span className={cn("text-sm", d.isToday ? "font-medium text-lp-text" : "text-lp-muted")}>
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="activity-title" className="space-y-4 bg-lp-surface p-5 sm:p-6">
        <h2 id="activity-title" className="font-lp-display text-2xl font-medium">Activity</h2>

        <div className="overflow-x-auto pb-1">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
            {cells.map((c) => (
              <div
                key={c.key}
                title={
                  c.future
                    ? undefined
                    : `${c.date.toLocaleDateString("en", { month: "short", day: "numeric" })}: ${c.minutes} min`
                }
                className={cn("size-3.5", c.future ? "bg-transparent" : level(c.minutes))}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-lp-muted">
          <span>Less</span>
          {[0, 10, 30, 60, 100].map((m) => (
            <span key={m} className={cn("size-3", level(m))} />
          ))}
          <span>More</span>
        </div>
      </section>

      <StreakRuleDialog open={editing} onOpenChange={setEditing} rule={rule} onSave={save} />
    </div>
  )
}

export function StreakView() {
  const { data: sessions, isPending, error } = useStudySessions()
  const { data: tasks, isPending: tasksPending } = useTasks()

  if (isPending || tasksPending) return <div className="h-96 animate-pulse bg-lp-surface" aria-busy="true" />
  if (error) return <p role="alert" className="text-red-300">{error.message}</p>

  return <StreakContent sessions={sessions} tasks={tasks ?? []} />
}