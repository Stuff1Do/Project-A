"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, Pause, Play, RotateCcw, Settings } from "lucide-react"
import { btnGhost, btnPrimary } from "@/components/landing/shared"
import { usePomodoro, type Mode } from "@/hooks/use-pomodoro"
import { useSaveSession } from "@/hooks/use-study-sessions"
import { useTasks } from "@/hooks/use-tasks"
import { useTimerTask } from "@/hooks/use-timer-task"
import { useTimerSettings } from "@/hooks/use-timer-settings"
import { playChime, unlockAudio } from "@/lib/chime"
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

// The ring is drawn in a 100 x 100 box, so its length is easy to work out
const RADIUS = 46
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function Timer() {
  const saveSession = useSaveSession()
  const { settings, save: saveSettings } = useTimerSettings()
  const { taskId, setTaskId } = useTimerTask()
  const { data: tasks } = useTasks()
  const openTasks = (tasks ?? []).filter((t) => !t.is_done)
  // A finished or deleted task drops off the timer by itself
  const task = openTasks.find((t) => t.id === taskId)
  const [editing, setEditing] = useState(false)

  const { mode, isRunning, remainingMs, durationMs, start, pause, reset, switchMode } =
    usePomodoro(settings, (s) =>
      saveSession.mutate({
        started_at: s.startedAt.toISOString(),
        duration_minutes: s.minutes,
      })
    )

  // Show the countdown in the browser tab title
  useEffect(() => {
    document.title = isRunning ? `${format(remainingMs)} · ${LABELS[mode]}` : "Project A"
  }, [isRunning, remainingMs, mode])

  // A running timer that rolls over into the next mode has just ended. The mode buttons are
  // disabled while it runs, so this cannot come from switching modes by hand.
  const previous = useRef({ mode, isRunning })
  useEffect(() => {
    const was = previous.current
    if (settings.sound && was.isRunning && mode !== was.mode) playChime(was.mode)
    previous.current = { mode, isRunning }
  }, [mode, isRunning, settings.sound])

  // The ring starts full and empties as time passes
  const left = Math.max(0, Math.min(1, remainingMs / durationMs))

  return (
    <div className="flex flex-col items-center gap-8 py-4">
      <div role="group" aria-label="Timer mode" className="flex flex-wrap justify-center gap-x-8 gap-y-1">
        {(Object.keys(LABELS) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            disabled={isRunning}
            onClick={() => switchMode(m)}
            className={`min-h-11 border-b-2 px-1 font-lp-display text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text ${
              mode === m
                ? "border-lp-text text-lp-text"
                : "border-transparent text-lp-muted hover:text-lp-text disabled:opacity-50"
            }`}
          >
            {LABELS[m]}
          </button>
        ))}
      </div>

      <div className="relative size-[min(80vw,26rem)]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="3" />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#f1f3f4"
            strokeWidth="3"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - left)}
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-lp-display text-[clamp(52px,16vw,88px)] font-medium leading-none tracking-tight tabular-nums">
            {format(remainingMs)}
          </p>
          {mode === "focus" && task ? (
            <p title={task.title} className="mt-4 line-clamp-2 max-w-[65%] text-center text-lg leading-snug text-lp-text">
              {task.title}
            </p>
          ) : (
            <p className="mt-3 text-sm text-lp-muted">{LABELS[mode]}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {isRunning ? (
          <button type="button" onClick={pause} className={`${btnPrimary} min-w-40 gap-2`}>
            <Pause className="size-4" /> Pause
          </button>
        ) : (
          <button type="button" onClick={() => {
              unlockAudio() // lets the browser play the sound later
              start()
            }} className={`${btnPrimary} min-w-40 gap-2`}>
            <Play className="size-4" /> Start
          </button>
        )}
        <button type="button" onClick={reset} className={`${btnGhost} gap-2`}>
          <RotateCcw className="size-4" /> Reset
        </button>
        <button
          type="button"
          disabled={isRunning}
          onClick={() => setEditing(true)}
          aria-label="Timer settings"
          className="flex size-11 items-center justify-center border border-lp-text2 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-lp-text disabled:opacity-50"
        >
          <Settings className="size-5" />
        </button>
      </div>

      <div className="w-full max-w-sm">
        <label htmlFor="timer-task" className="mb-2 block text-center text-sm text-lp-muted">Working on</label>
        <div className="relative">
          <select
            id="timer-task"
            value={task?.id ?? ""}
            onChange={(e) => setTaskId(e.target.value || null)}
            className="min-h-11 w-full appearance-none border border-lp-text2 bg-lp-page pl-4 pr-10 text-lp-text outline-none [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"
          >
            <option value="">No task</option>
            {openTasks.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
        </div>
      </div>

      {saveSession.isError && (
        <p role="alert" className="text-sm text-red-300">
          Could not save your last session: {saveSession.error.message}
        </p>
      )}

      <TimerSettingsDialog
        open={editing}
        onOpenChange={setEditing}
        settings={settings}
        onSave={(next) => {
          saveSettings(next)
          reset() // apply the new length to the current mode
        }}
      />
    </div>
  )
}