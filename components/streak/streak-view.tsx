"use client"

import { useState } from "react"
import Link from "next/link"
import { CalendarCheck, Check, Flame, Trophy } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useStudySessions, type StudySession } from "@/hooks/use-study-sessions"
import { heatmapCells, lastDays, streakStats } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

// Heatmap shading by minutes studied that day
function level(minutes: number) {
  if (minutes === 0) return "bg-muted"
  if (minutes < 25) return "bg-primary/25"
  if (minutes < 50) return "bg-primary/50"
  if (minutes < 100) return "bg-primary/75"
  return "bg-primary"
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <div className="text-muted-foreground">{icon}</div>
        <div>
          <p className="text-xl font-semibold leading-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function StreakContent({ sessions }: { sessions: StudySession[] }) {
  const [now] = useState(() => new Date())

  const stats = streakStats(sessions, now)
  const week = lastDays(sessions, 7, now)
  const cells = heatmapCells(sessions, 17, now)

  const message = stats.studiedToday
    ? "You've studied today. Your streak is safe."
    : stats.current > 0
      ? "Study today to keep your streak alive."
      : "Finish a focus session to start a streak."

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
          <Flame
            className={cn(
              "size-14",
              stats.current > 0 ? "text-orange-500" : "text-muted-foreground/40"
            )}
          />
          <div>
            <p className="text-5xl font-bold tabular-nums">{stats.current}</p>
            <p className="text-sm text-muted-foreground">
              day{stats.current === 1 ? "" : "s"} in a row
            </p>
          </div>
          <p className="text-sm">{message}</p>
          {!stats.studiedToday && (
            <Link href="/timer" className={buttonVariants()}>
              Start a session
            </Link>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={<Trophy className="size-5" />}
          label="Longest streak"
          value={plural(stats.longest, "day")}
        />
        <StatCard
          icon={<CalendarCheck className="size-5" />}
          label="Days studied in total"
          value={plural(stats.activeDays, "day")}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 7 days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between gap-1">
            {week.map((d) => (
              <div key={d.key} className="flex flex-col items-center gap-1.5">
                <div
                  title={`${d.minutes} min`}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full border",
                    d.minutes > 0
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-muted/40 text-transparent",
                    d.isToday && "ring-2 ring-ring ring-offset-2 ring-offset-background"
                  )}
                >
                  <Check className="size-4" />
                </div>
                <span
                  className={cn(
                    "text-xs",
                    d.isToday ? "font-semibold" : "text-muted-foreground"
                  )}
                >
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="overflow-x-auto pb-1">
            <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
              {cells.map((c) => (
                <div
                  key={c.key}
                  title={
                    c.future
                      ? undefined
                      : `${c.date.toLocaleDateString("en", {
                          month: "short",
                          day: "numeric",
                        })}: ${c.minutes} min`
                  }
                  className={cn(
                    "size-3.5 rounded-sm",
                    c.future ? "bg-transparent" : level(c.minutes)
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>Less</span>
            {[0, 10, 30, 60, 100].map((m) => (
              <span key={m} className={cn("size-3 rounded-sm", level(m))} />
            ))}
            <span>More</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function StreakView() {
  const { data: sessions, isPending, error } = useStudySessions()

  if (isPending) return <Skeleton className="h-96 w-full" />
  if (error) return <p className="text-sm text-destructive">{error.message}</p>

  return <StreakContent sessions={sessions} />
}