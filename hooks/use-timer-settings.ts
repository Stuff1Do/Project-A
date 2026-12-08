"use client"

import { useCallback, useSyncExternalStore } from "react"

export type TimerSettings = {
  focus: number      // minutes
  short: number      // minutes
  long: number       // minutes
  longEvery: number  // long break after this many focus sessions
  autoStart: boolean // start the next timer automatically
  sound: boolean     // play a sound when a timer ends
}

export const DEFAULT_SETTINGS: TimerSettings = {
  focus: 25,
  short: 5,
  long: 15,
  longEvery: 4,
  autoStart: false,
  sound: false,
}

const STORAGE_KEY = "project-a:timer-settings"

function clamp(value: unknown, min: number, max: number, fallback: number) {
  const n = Math.round(Number(value))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

// Keeps bad values (0, negatives, text) out of the timer
export function sanitize(s: Partial<TimerSettings>): TimerSettings {
  return {
    focus: clamp(s.focus, 1, 180, DEFAULT_SETTINGS.focus),
    short: clamp(s.short, 1, 60, DEFAULT_SETTINGS.short),
    long: clamp(s.long, 1, 120, DEFAULT_SETTINGS.long),
    longEvery: clamp(s.longEvery, 2, 10, DEFAULT_SETTINGS.longEvery),
    autoStart: s.autoStart === true,
    sound: s.sound === true,
  }
}

const listeners = new Set<() => void>()

// getSnapshot must return the same object until the stored data changes
let cachedRaw: string | null | undefined
let cachedValue: TimerSettings = DEFAULT_SETTINGS

function read(): TimerSettings {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {}
  if (raw === cachedRaw) return cachedValue
  cachedRaw = raw
  try {
    cachedValue = raw ? sanitize(JSON.parse(raw)) : DEFAULT_SETTINGS
  } catch {
    cachedValue = DEFAULT_SETTINGS
  }
  return cachedValue
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  window.addEventListener("storage", callback) // changes from other tabs
  return () => {
    listeners.delete(callback)
    window.removeEventListener("storage", callback)
  }
}

export function useTimerSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS)

  const save = useCallback((next: Partial<TimerSettings>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitize(next)))
    } catch {}
    listeners.forEach((l) => l())
  }, [])

  return { settings, save }
}