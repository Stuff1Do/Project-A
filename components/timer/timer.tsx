"use client"

import { useEffect, useState } from "react"
import { Pause, Play, RotateCcw, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePomodoro, type Mode } from "@/hooks/use-pomodoro"
import { useSaveSession, useStudySessions } from "@/hooks/use-study-sessions"
import { useTimerSettings } from "@/hooks/use-timer-settings"
import { todayStats } from "@/lib/analytics"
import { TimerSettingsDialog } from "./timer-settings-dialog"

const LABELS: Record<Mode, string> = {
  focus: "Focus",
  short: "Short break",
  long: "Long break",
}

function format(ms: number) {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export function Timer() {
  const saveSession = useSaveSession()
  const { data: sessions } = useStudySessions()
  const { settings, save: saveSettings } = useTimerSettings()
  const [editing, setEditing] = useState(false)

  const {
    mode,
    isRunning,
    remainingMs,
    durationMs,
    completedFocus,
    start,
    pause,
    reset,
    switchMode,
  } = usePomodoro(settings, (s) =>
    saveSession.mutate({
      started_at: s.startedAt.toISOString(),
      duration_minutes: s.minutes,
    })
  )

  // Show the countdown in the browser tab title
  useEffect(() => {
    document.title = isRunning
      ? `${format(remainingMs)} · ${LABELS[mode]}`
      : "Project A"
  }, [isRunning, remainingMs, mode])

  const progress = ((durationMs - remainingMs) / durationMs) * 100
  const stats = todayStats(sessions ?? [])

  return (
    <Card>
      <CardContent className="space-y-6 py-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(LABELS) as Mode[]).map((m) => (
              <Button
                key={m}
                variant={mode === m ? "default" : "outline"}
                disabled={isRunning}
                onClick={() => switchMode(m)}
              >
                {LABELS[m]}
              </Button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon"
            disabled={isRunning}
            onClick={() => setEditing(true)}
            aria-label="Timer settings"
            >
            <Settings />
            </Button>
        </div>

        {editing && (
          <TimerSettingsDialog
                open={editing}
                onOpenChange={setEditing}
                settings={settings}
                onSave={(next) => {
                    saveSettings(next)
                    reset() // apply the new length to the current mode
                }}
                />
        )}

        <div className="text-center">
          <p className="text-7xl font-bold tabular-nums">{format(remainingMs)}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {LABELS[mode]}
            {completedFocus > 0 && ` · ${completedFocus} done this visit`}
          </p>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-center gap-2">
          {isRunning ? (
            <Button onClick={pause}>
              <Pause /> Pause
            </Button>
          ) : (
            <Button onClick={start}>
              <Play /> Start
            </Button>
          )}
          <Button variant="outline" onClick={reset}>
            <RotateCcw /> Reset
          </Button>
        </div>

        <div className="border-t pt-4 text-center text-sm text-muted-foreground">
          Today: {stats.count} session{stats.count === 1 ? "" : "s"} ·{" "}
          {stats.minutes} min
          {saveSession.isError && (
            <p className="mt-1 text-destructive">
              Could not save your last session: {saveSession.error.message}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}