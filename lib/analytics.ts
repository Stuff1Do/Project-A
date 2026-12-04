type SessionLike = { started_at: string; duration_minutes: number }

// Local date, not UTC, so a session at 11pm counts for that day
export const dayKey = (d: Date) => d.toLocaleDateString("en-CA") // "2026-12-04"

export function todayStats(sessions: SessionLike[]) {
  const today = dayKey(new Date())
  const todays = sessions.filter((s) => dayKey(new Date(s.started_at)) === today)
  return {
    count: todays.length,
    minutes: todays.reduce((sum, s) => sum + s.duration_minutes, 0),
  }
}

export function minutesByDay(sessions: SessionLike[]) {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const key = dayKey(new Date(s.started_at))
    map.set(key, (map.get(key) ?? 0) + s.duration_minutes)
  }
  return map
}

// "2026-12-04" -> whole-day number, so two dates can be compared without DST problems
const dayNumber = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

export function streakStats(sessions: SessionLike[], now = new Date()) {
  const days = [...minutesByDay(sessions).keys()].sort()
  const set = new Set(days)

  // Current streak: count back from today. If you haven't studied yet today,
  // start from yesterday so the streak isn't shown as broken until the day ends.
  const studiedToday = set.has(dayKey(now))
  const cursor = new Date(now)
  if (!studiedToday) cursor.setDate(cursor.getDate() - 1)
  let current = 0
  while (set.has(dayKey(cursor))) {
    current++
    cursor.setDate(cursor.getDate() - 1)
  }

  // Longest streak: longest run of consecutive days in the whole history
  let longest = 0
  let run = 0
  let prev: number | null = null
  for (const key of days) {
    const n = dayNumber(key)
    run = prev !== null && n - prev === 1 ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = n
  }

  return { current, longest, studiedToday, activeDays: days.length }
}

export function lastDays(sessions: SessionLike[], count = 7, now = new Date()) {
  const minutes = minutesByDay(sessions)
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() - (count - 1 - i))
    const key = dayKey(d)
    return {
      key,
      label: d.toLocaleDateString("en", { weekday: "short" }),
      minutes: minutes.get(key) ?? 0,
      isToday: key === dayKey(now),
    }
  })
}

// One cell per day, in week order (Sun to Sat), ending with the current week
export function heatmapCells(sessions: SessionLike[], weeks = 17, now = new Date()) {
  const minutes = minutesByDay(sessions)
  const todayKey = dayKey(now)
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay() - (weeks - 1) * 7)

  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = dayKey(d)
    return {
      key,
      date: d,
      minutes: minutes.get(key) ?? 0,
      future: key > todayKey,
    }
  })

  
}

export function formatMinutes(total: number) {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m}m`
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

// One entry per day for the last `count` days, oldest first
export function rangeDays(sessions: SessionLike[], count: number, now = new Date()) {
  const minutes = minutesByDay(sessions)
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() - (count - 1 - i))
    const key = dayKey(d)
    return {
      key,
      weekday: d.toLocaleDateString("en", { weekday: "short" }),
      date: d.toLocaleDateString("en", { month: "short", day: "numeric" }),
      full: d.toLocaleDateString("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
      minutes: minutes.get(key) ?? 0,
    }
  })
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

// Total minutes per day of the week, across all history
export function minutesByWeekday(sessions: SessionLike[]) {
  const totals = new Array<number>(7).fill(0)
  for (const s of sessions) {
    totals[new Date(s.started_at).getDay()] += s.duration_minutes
  }
  return WEEKDAY_LABELS.map((label, i) => ({ label, minutes: totals[i] }))
}

export function overallStats(sessions: SessionLike[], now = new Date()) {
  const minutes = minutesByDay(sessions)
  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration_minutes, 0)
  const activeDays = minutes.size

  let best: { key: string; minutes: number } | null = null
  for (const [key, m] of minutes) {
    if (!best || m > best.minutes) best = { key, minutes: m }
  }

  // Last 7 days vs the 7 days before that
  const recent = rangeDays(sessions, 14, now)
  const prevWeek = recent.slice(0, 7).reduce((sum, d) => sum + d.minutes, 0)
  const thisWeek = recent.slice(7).reduce((sum, d) => sum + d.minutes, 0)
  const weekChange =
    prevWeek === 0 ? null : Math.round(((thisWeek - prevWeek) / prevWeek) * 100)

  return {
    totalMinutes,
    sessionCount: sessions.length,
    activeDays,
    avgPerActiveDay: activeDays === 0 ? 0 : Math.round(totalMinutes / activeDays),
    best,
    thisWeek,
    prevWeek,
    weekChange,
  }
}

type TaskLike = {
  is_done: boolean
  due_date: string | null
  completed_at: string | null
}

export function taskStats(tasks: TaskLike[], now = new Date()) {
  const todayKey = dayKey(now)
  const done = tasks.filter((t) => t.is_done)
  const open = tasks.filter((t) => !t.is_done)

  // Completed tasks per local day
  const perDay = new Map<string, number>()
  for (const t of done) {
    if (!t.completed_at) continue
    const key = dayKey(new Date(t.completed_at))
    perDay.set(key, (perDay.get(key) ?? 0) + 1)
  }

  let best: { key: string; count: number } | null = null
  for (const [key, count] of perDay) {
    if (!best || count > best.count) best = { key, count }
  }

  // Last 7 days vs the 7 days before that
  const keys = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() - (13 - i))
    return dayKey(d)
  })
  const sum = (list: string[]) => list.reduce((s, k) => s + (perDay.get(k) ?? 0), 0)

  // On time = finished on or before the due date
  let dueTotal = 0
  let onTime = 0
  for (const t of done) {
    if (!t.due_date || !t.completed_at) continue
    dueTotal++
    if (dayKey(new Date(t.completed_at)) <= t.due_date) onTime++
  }

  return {
    total: tasks.length,
    completed: done.length,
    open: open.length,
    overdue: open.filter((t) => t.due_date && t.due_date < todayKey).length,
    completionRate:
      tasks.length === 0 ? 0 : Math.round((done.length / tasks.length) * 100),
    best,
    thisWeek: sum(keys.slice(7)),
    prevWeek: sum(keys.slice(0, 7)),
    dueTotal,
    onTime,
    onTimeRate: dueTotal === 0 ? null : Math.round((onTime / dueTotal) * 100),
  }
}