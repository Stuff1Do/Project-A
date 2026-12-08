"use client"

import { useCallback, useSyncExternalStore } from "react"

// The task chosen for the timer is remembered in the browser, so it survives page changes and reloads
const KEY = "project-a:timer-task"
const listeners = new Set<() => void>()

function read() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  window.addEventListener("storage", callback) // changes from other tabs
  return () => {
    listeners.delete(callback)
    window.removeEventListener("storage", callback)
  }
}

export function useTimerTask() {
  const taskId = useSyncExternalStore(subscribe, read, () => null)

  const setTaskId = useCallback((id: string | null) => {
    try {
      if (id) localStorage.setItem(KEY, id)
      else localStorage.removeItem(KEY)
    } catch {}
    listeners.forEach((l) => l())
  }, [])

  return { taskId, setTaskId }
}