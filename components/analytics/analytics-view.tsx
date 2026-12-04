"use client"

import { useState } from "react"
import Link from "next/link"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
  
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { useStudySessions, type StudySession } from "@/hooks/use-study-sessions"
import { useTasks } from "@/hooks/use-tasks"


import {
  formatMinutes,
  minutesByWeekday,
  overallStats,
  rangeDays,
  taskStats,
} from "@/lib/analytics"

import {
  CircleCheck,
  Clock,
  ListTodo,
  Percent,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react"


const dailyConfig = {
  minutes: { label: "Focus minutes", color: "var(--chart-2)" },
} satisfies ChartConfig

const weekdayConfig = {
  minutes: { label: "Focus minutes", color: "var(--chart-4)" },
} satisfies ChartConfig

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode
  label: string
  value: string
  hint?: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3">
        <div className="pt-1 text-muted-foreground">{icon}</div>
        <div className="min-w-0">
          <p className="text-xl font-semibold leading-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
          {hint && <div className="mt-1 text-xs">{hint}</div>}
        </div>
      </CardContent>
    </Card>
  )
}

function TaskStats() {
  const [now] = useState(() => new Date())
  const { data: tasks, isPending, error } = useTasks()

  if (isPending) return <Skeleton className="h-40 w-full" />
  if (error) return <p className="text-sm text-destructive">{error.message}</p>

  if (tasks.length === 0) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-sm text-muted-foreground">
          No tasks yet.{" "}
          <Link href="/tasks" className="underline underline-offset-4">
            Add one
          </Link>{" "}
          to see your task stats.
        </CardContent>
      </Card>
    )
  }

  const s = taskStats(tasks, now)
  const muted = "text-muted-foreground"

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Tasks</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={<CircleCheck className="size-5" />}
          label="Tasks completed (lifetime)"
          value={String(s.completed)}
        />
        <StatCard
          icon={<Trophy className="size-5" />}
          label="Most completed in a day"
          value={s.best ? String(s.best.count) : "–"}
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
        <StatCard
          icon={<TrendingUp className="size-5" />}
          label="Completed in the last 7 days"
          value={String(s.thisWeek)}
          hint={<span className={muted}>{s.prevWeek} the week before</span>}
        />
        <StatCard
          icon={<Percent className="size-5" />}
          label="Completion rate"
          value={`${s.completionRate}%`}
          hint={
            <span className={muted}>
              {s.completed} of {s.total} tasks
            </span>
          }
        />
        <StatCard
          icon={<Target className="size-5" />}
          label="Finished on time"
          value={s.onTimeRate === null ? "–" : `${s.onTimeRate}%`}
          hint={
            <span className={muted}>
              {s.dueTotal > 0
                ? `${s.onTime} of ${s.dueTotal} with due dates`
                : "No completed tasks with due dates yet"}
            </span>
          }
        />
        <StatCard
          icon={<ListTodo className="size-5" />}
          label="Open tasks"
          value={String(s.open)}
          hint={
            s.overdue > 0 ? (
              <span className="text-destructive">{s.overdue} overdue</span>
            ) : (
              <span className={muted}>None overdue</span>
            )
          }
        />
      </div>
    </div>
  )
}

function AnalyticsContent({ sessions }: { sessions: StudySession[] }) {
  const [now] = useState(() => new Date())
  const [range, setRange] = useState<7 | 30>(7)

  const stats = overallStats(sessions, now)
  const daily = rangeDays(sessions, range, now)
  const weekday = minutesByWeekday(sessions)
  const rangeTotal = daily.reduce((sum, d) => sum + d.minutes, 0)

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            No focus sessions yet. Finish one and your stats will show up here.
          </p>
          <Link href="/timer" className={buttonVariants()}>
            Start a session
          </Link>
        </CardContent>
      </Card>
    )
  }

  const change = stats.weekChange
  const weekHint =
    change === null ? (
      <span className="text-muted-foreground">No data for the week before</span>
    ) : (
      <span
        className={
          change >= 0
            ? "flex items-center gap-1 text-primary"
            : "flex items-center gap-1 text-destructive"
        }
      >
        {change >= 0 ? (
          <TrendingUp className="size-3" />
        ) : (
          <TrendingDown className="size-3" />
        )}
        {change >= 0 ? "+" : ""}
        {change}% vs the week before
      </span>
    )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Clock className="size-5" />}
          label="Total focus time"
          value={formatMinutes(stats.totalMinutes)}
        />
        <StatCard
          icon={<Timer className="size-5" />}
          label="Sessions completed"
          value={String(stats.sessionCount)}
        />
        <StatCard
          icon={<Clock className="size-5" />}
          label="Average per study day"
          value={formatMinutes(stats.avgPerActiveDay)}
          hint={
            stats.best && (
              <span className="text-muted-foreground">
                Best day: {formatMinutes(stats.best.minutes)}
              </span>
            )
          }
        />
        <StatCard
          icon={<TrendingUp className="size-5" />}
          label="Last 7 days"
          value={formatMinutes(stats.thisWeek)}
          hint={weekHint}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Focus time per day</CardTitle>
            <p className="text-xs text-muted-foreground">
              {formatMinutes(rangeTotal)} in the last {range} days
            </p>
          </div>
          <div className="flex gap-1">
            {([7, 30] as const).map((r) => (
              <Button
                key={r}
                size="sm"
                variant={range === r ? "default" : "outline"}
                onClick={() => setRange(r)}
              >
                {r} days
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={dailyConfig} className="h-64 w-full">
                <BarChart data={daily} margin={{ top: 20 }}>
                    <CartesianGrid vertical={false} />
                    <YAxis
                    width={52}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    domain={[0, (dataMax: number) => Math.max(dataMax, 10)]}
                    tickFormatter={(v: number) => formatMinutes(v)}
                    />
                    <XAxis
                    dataKey={range === 7 ? "weekday" : "date"}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    interval={range === 30 ? 4 : 0}
                    />
                    <ChartTooltip
                    content={
                        <ChartTooltipContent
                        labelFormatter={(_, payload) => payload?.[0]?.payload?.full}
                        />
                    }
                    />
                    <Bar dataKey="minutes" fill="var(--color-minutes)" radius={4}>
                    {range === 7 && (
                        <LabelList
                            dataKey="minutes"
                            position="top"
                            offset={6}
                            fontSize={11}
                            className="fill-foreground"
                            formatter={(v: unknown) => {
                                const n = Number(v)
                                return n > 0 ? formatMinutes(n) : ""
                            }}
                            />
                    )}
                    </Bar>
                </BarChart>
                </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>When you study most</CardTitle>
          <p className="text-xs text-muted-foreground">
            Total focus minutes by day of the week, across all your sessions
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer config={weekdayConfig} className="h-56 w-full">
                <BarChart data={weekday} margin={{ top: 20 }}>
                    <CartesianGrid vertical={false} />
                    <YAxis
                    width={52}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    domain={[0, (dataMax: number) => Math.max(dataMax, 10)]}
                    tickFormatter={(v: number) => formatMinutes(v)}
                    />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="minutes" fill="var(--color-minutes)" radius={4}>
                    <LabelList
                        dataKey="minutes"
                        position="top"
                        offset={6}
                        fontSize={11}
                        className="fill-foreground"
                        formatter={(v: unknown) => {
                            const n = Number(v)
                            return n > 0 ? formatMinutes(n) : ""
                        }}
                        />
                    </Bar>
                </BarChart>
                </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

export function AnalyticsView() {
  const { data: sessions, isPending, error } = useStudySessions()

  if (isPending) return <Skeleton className="h-96 w-full" />
  if (error) return <p className="text-sm text-destructive">{error.message}</p>

  return (
    <div className="space-y-6">
      <AnalyticsContent sessions={sessions} />
      <TaskStats />
    </div>
  )
}