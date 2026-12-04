"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { TimerSettings } from "@/hooks/use-timer-settings"

export type Mode = "focus" | "short" | "long"

export type CompletedSession = { startedAt: Date; minutes: number }

export function usePomodoro(
  settings: TimerSettings,
  onFocusComplete?: (s: CompletedSession) => void
) {
  const [mode, setMode] = useState<Mode>("focus")
  const [isRunning, setIsRunning] = useState(false)
  const [pausedMs, setPausedMs] = useState<number | null>(null) // null = untouched
  const [tickMs, setTickMs] = useState(0)
  const [completedFocus, setCompletedFocus] = useState(0)

  const endAtRef = useRef<number | null>(null)
  const startedAtRef = useRef<Date | null>(null)
  const settingsRef = useRef(settings)
  const callbackRef = useRef(onFocusComplete)

  // Keep the latest values without restarting the interval
  useEffect(() => {
    settingsRef.current = settings
    callbackRef.current = onFocusComplete
  })

  const durationMs = settings[mode] * 60_000
  const remainingMs = isRunning ? tickMs : (pausedMs ?? durationMs)

  const switchMode = useCallback((next: Mode) => {
    setMode(next)
    setIsRunning(false)
    setPausedMs(null)
    endAtRef.current = null
    startedAtRef.current = null
  }, [])

  const begin = useCallback((ms: number) => {
    const now = Date.now()
    if (!startedAtRef.current) startedAtRef.current = new Date(now)
    endAtRef.current = now + ms
    setTickMs(ms)
    setIsRunning(true)
  }, [])

  useEffect(() => {
    if (!isRunning) return

    const id = setInterval(() => {
      if (endAtRef.current === null) return

      const left = Math.max(0, endAtRef.current - Date.now())
      setTickMs(left)
      if (left > 0) return

      const cfg = settingsRef.current
      let next: Mode

      if (mode === "focus") {
        if (startedAtRef.current) {
          callbackRef.current?.({
            startedAt: startedAtRef.current,
            minutes: cfg.focus,
          })
        }
        const count = completedFocus + 1
        setCompletedFocus(count)
        next = count % cfg.longEvery === 0 ? "long" : "short"
      } else {
        next = "focus"
      }

      switchMode(next)
      if (cfg.autoStart) begin(cfg[next] * 60_000)
    }, 250)

    return () => clearInterval(id)
  }, [isRunning, mode, completedFocus, switchMode, begin])

  const start = useCallback(() => {
    if (isRunning) return
    begin(pausedMs ?? durationMs)
  }, [isRunning, begin, pausedMs, durationMs])

  const pause = useCallback(() => {
    if (!isRunning || endAtRef.current === null) return
    setPausedMs(Math.max(0, endAtRef.current - Date.now()))
    endAtRef.current = null
    setIsRunning(false)
  }, [isRunning])

  const reset = useCallback(() => switchMode(mode), [switchMode, mode])

  return {
    mode,
    isRunning,
    remainingMs,
    durationMs,
    completedFocus,
    start,
    pause,
    reset,
    switchMode,
  }
}