"use client"

import Link from "next/link"
import { Flame } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useStudySessions } from "@/hooks/use-study-sessions"
import { useStreakRule } from "@/hooks/use-streak-rule"
import { useTasks } from "@/hooks/use-tasks"
import { qualifyingDays, streakFromDays } from "@/lib/streak"

export function AppHeader() {
  const { data: sessions } = useStudySessions()
  const { data: tasks } = useTasks()
  const { rule } = useStreakRule()
  const streak =
    sessions && tasks ? streakFromDays(qualifyingDays(sessions, tasks, rule)).current : null

  return (
    <header className="flex h-12 items-center gap-3 bg-lp-page px-4 font-lp-mono text-sm text-lp-text">
      <SidebarTrigger />

      <div className="ml-auto flex items-center gap-5">
        {/* The date is rendered on the server and the browser, so allow them to differ by time zone */}
        <span suppressHydrationWarning className="hidden text-lp-muted sm:inline">
          {new Date().toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" })}
        </span>

        {streak !== null && (
          <Link
            href="/streak"
            aria-label={`Current streak: ${streak} day${streak === 1 ? "" : "s"}`}
            className="flex min-h-9 items-center gap-2 px-2 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
          >
            <Flame className="size-4" aria-hidden="true" />
            <span className="tabular-nums">{streak} day{streak === 1 ? "" : "s"}</span>
          </Link>
        )}
      </div>
    </header>
  )
}