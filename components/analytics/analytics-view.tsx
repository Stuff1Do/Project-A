"use client"

import { useState } from "react"
import Link from "next/link"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import { TrendingDown, TrendingUp } from "lucide-react"
import { btnPrimary } from "@/components/landing/shared"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { useStudySessions, type StudySession } from "@/hooks/use-study-sessions"
import { useTasks } from "@/hooks/use-tasks"
import { formatMinutes, minutesByWeekday, overallStats, rangeDays, taskStats } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const chartConfig = {
  minutes: { label: "Focus minutes", color: "#f1f3f4" },
} satisfies ChartConfig

// Light axis text and grid on the dark panels, whatever the app theme is
const chartClass =
  "w-full [&_.recharts-cartesian-axis-tick_text]:fill-lp-muted!"

const muted = "text-lp-muted"

function Stat({ value, label, hint }: { value: string; label: string; hint?: React.ReactNode }) {
  return (
    <div className="bg-lp-inset px-5 py-4 sm:px-6 sm:py-5">
      <p className="font-lp-display text-4xl font-medium leading-none tracking-tight tabular-nums sm:text-[44px]">
        {value}
      </p>
      <p className="mt-3 text-[15px] leading-snug text-lp-text2">{label}</p>
      {hint && <div className="mt-1 text-sm">{hint}</div>}
    </div>
  )
}

function Trend({ change, compared }: { change: number | null; compared: string }) {
  if (change === null) return <span className={muted}>No data for the {compared} before</span>
  const up = change >= 0
  return (
    <span className={cn("flex items-center gap-1", up ? "text-lp-text" : "text-red-300")}>
      {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      {up ? "+" : ""}
      {change}% vs the {compared} before
    </span>
  )
}

function TaskStats() {
  const [now] = useState(() => new Date())
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) return <div className="h-40 animate-pulse bg-lp-surface" aria-busy="true" />
  if (error) return <p role="alert" className="text-red-300">{error.message}</p>

  if (tasks.length === 0) {
    return (
      <section className="bg-lp-surface p-5 text-lp-text2 sm:p-6">
        No tasks yet.{" "}
        <Link href="/tasks" className="underline underline-offset-4">Add one</Link> to see your task stats.
      </section>
    )
  }

  const s = taskStats(tasks, now)

  return (
    <section aria-labelledby="tasks-title" className="space-y-4">
      <h2 id="tasks-title" className="font-lp-display text-2xl font-medium">Tasks</h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Stat value={String(s.completed)} label="Tasks completed (lifetime)" />
        <Stat
          value={s.best ? String(s.best.count) : "–"}
          label="Most completed in a day"
          hint={
            s.best && (
              <span className={muted}>
                {new Date(`${s.best.key}T00:00:00`).toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )
          }
        />
        <Stat
          value={String(s.thisWeek)}
          label="Completed in the last 7 days"
          hint={<span className={muted}>{s.prevWeek} the week before</span>}
        />
        <Stat
          value={`${s.completionRate}%`}
          label="Completion rate"
          hint={<span className={muted}>{s.completed} of {s.total} tasks</span>}
        />
        <Stat
          value={s.onTimeRate === null ? "–" : `${s.onTimeRate}%`}
          label="Finished on time"
          hint={
            <span className={muted}>
              {s.dueTotal > 0
                ? `${s.onTime} of ${s.dueTotal} with due dates`
                : "No completed tasks with due dates yet"}
            </span>
          }
        />
        <Stat
          value={String(s.open)}
          label="Open tasks"
          hint={
            s.overdue > 0 ? (
              <span className="text-red-300">{s.overdue} overdue</span>
            ) : (
              <span className={muted}>None overdue</span>
            )
          }
        />
      </div>
    </section>
  )
}

function AnalyticsContent({ sessions }: { sessions: StudySession[] }) {
  const [now] = useState(() => new Date())
  const [range, setRange] = useState<7 | 30>(7)

  if (sessions.length === 0) {
    return (
      <section className="flex flex-col items-start gap-4 bg-lp-alt p-5 sm:p-8">
        <p className="max-w-[48ch] text-lp-text2">
          No focus sessions yet. Finish one and your stats will show up here.
        </p>
        <Link href="/timer" className={btnPrimary}>Start a session</Link>
      </section>
    )
  }

  const stats = overallStats(sessions, now)
  const daily = rangeDays(sessions, range, now)
  const weekday = minutesByWeekday(sessions)
  const rangeTotal = daily.reduce((sum, d) => sum + d.minutes, 0)

  const yAxis = (
    <YAxis
      width={52}
      tickLine={false}
      axisLine={false}
      allowDecimals={false}
      domain={[0, (dataMax: number) => Math.max(dataMax, 10)]}
      tickFormatter={(v: unknown) => formatMinutes(Number(v))}
    />
  )
  const barLabels = (
    <LabelList
      dataKey="minutes"
      position="top"
      offset={6}
      fontSize={11}
      className="fill-lp-text"
      formatter={(v: unknown) => {
        const n = Number(v)
        return n > 0 ? formatMinutes(n) : ""
      }}
    />
  )

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={formatMinutes(stats.totalMinutes)} label="Total focus time" />
        <Stat value={String(stats.sessionCount)} label="Sessions completed" />
        <Stat
          value={formatMinutes(stats.avgPerActiveDay)}
          label="Average per study day"
          hint={stats.best && <span className={muted}>Best day: {formatMinutes(stats.best.minutes)}</span>}
        />
        <Stat
          value={formatMinutes(stats.thisWeek)}
          label="Last 7 days"
          hint={<Trend change={stats.weekChange} compared="week" />}
        />
      </div>

      <section aria-labelledby="daily-title" className="bg-lp-surface p-5 sm:p-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="daily-title" className="font-lp-display text-2xl font-medium">Focus time per day</h2>
            <p className={cn("mt-1 text-sm", muted)}>
              {formatMinutes(rangeTotal)} in the last {range} days
            </p>
          </div>
          <div className="flex gap-2">
            {([7, 30] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                className={cn(
                  "min-h-10 border px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text",
                  range === r
                    ? "border-lp-action bg-lp-action text-lp-ink"
                    : "border-lp-text2 text-lp-text hover:bg-white/10"
                )}
              >
                {r} days
              </button>
            ))}
          </div>
        </div>
        <ChartContainer config={chartConfig} className={cn("h-64", chartClass)}>
          <BarChart data={daily} margin={{ top: 20 }}>
            <CartesianGrid vertical={false} stroke="rgb(255 255 255 / 0.15)" />
            {yAxis}
            <XAxis
              dataKey={range === 7 ? "weekday" : "date"}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={range === 30 ? 4 : 0}
            />
            <ChartTooltip
              content={<ChartTooltipContent labelFormatter={(_, payload) => String(payload?.[0]?.payload?.full ?? "")} />}
            />
            <Bar dataKey="minutes" fill="var(--color-minutes)">
              {range === 7 && barLabels}
            </Bar>
          </BarChart>
        </ChartContainer>
      </section>

      <section aria-labelledby="weekday-title" className="bg-lp-surface p-5 sm:p-6">
        <h2 id="weekday-title" className="font-lp-display text-2xl font-medium">When you study most</h2>
        <p className={cn("mb-6 mt-1 text-sm", muted)}>
          Total focus minutes by day of the week, across all your sessions
        </p>
        <ChartContainer config={chartConfig} className={cn("h-56", chartClass)}>
          <BarChart data={weekday} margin={{ top: 20 }}>
            <CartesianGrid vertical={false} stroke="rgb(255 255 255 / 0.15)" />
            {yAxis}
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="minutes" fill="var(--color-minutes)">{barLabels}</Bar>
          </BarChart>
        </ChartContainer>
      </section>
    </>
  )
}

export function AnalyticsView() {
  const { data: sessions, isPending, error } = useStudySessions()

  if (isPending) return <div className="h-96 animate-pulse bg-lp-surface" aria-busy="true" />
  if (error) return <p role="alert" className="text-red-300">{error.message}</p>

  return (
    <div className="space-y-4">
      <AnalyticsContent sessions={sessions} />
      <TaskStats />
    </div>
  )
}