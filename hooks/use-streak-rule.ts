"use client"

import { useCallback, useSyncExternalStore } from "react"
import { DEFAULT_STREAK_RULE, sanitizeRule, type StreakRule } from "@/lib/streak"

// The rule is remembered in the browser
const KEY = "project-a:streak-rule"
const listeners = new Set<() => void>()

// getSnapshot must return the same object until the stored data changes
let cachedRaw: string | null | undefined
let cachedValue: StreakRule = DEFAULT_STREAK_RULE

function read(): StreakRule {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {}
  if (raw === cachedRaw) return cachedValue
  cachedRaw = raw
  try {
    cachedValue = raw ? sanitizeRule(JSON.parse(raw)) : DEFAULT_STREAK_RULE
  } catch {
    cachedValue = DEFAULT_STREAK_RULE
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

export function useStreakRule() {
  const rule = useSyncExternalStore(subscribe, read, () => DEFAULT_STREAK_RULE)

  const save = useCallback((next: StreakRule) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(sanitizeRule(next)))
    } catch {}
    listeners.forEach((l) => l())
  }, [])

  return { rule, save }
}