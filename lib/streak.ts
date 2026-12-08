import { dayKey, minutesByDay } from "@/lib/analytics"

// What a day has to contain to count toward the streak. A goal set to 0 is left out.
export type StreakRule = {
  minutes: number // focus minutes in a day
  sessions: number // completed focus sessions in a day
  tasks: number // tasks completed in a day
  match: "any" | "all" // meet any one of the goals, or all of them
}

// The same rule as before: one finished focus session
export const DEFAULT_STREAK_RULE: StreakRule = { minutes: 0, sessions: 1, tasks: 0, match: "any" }

const clamp = (v: unknown, max: number) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0
}

export function sanitizeRule(input: Partial<StreakRule>): StreakRule {
  const rule: StreakRule = {
    minutes: clamp(input.minutes, 600),
    sessions: clamp(input.sessions, 20),
    tasks: clamp(input.tasks, 20),
    match: input.match === "all" ? "all" : "any",
  }
  // A rule with no goals would count nothing, so fall back to the default
  if (rule.minutes + rule.sessions + rule.tasks === 0) return DEFAULT_STREAK_RULE
  return rule
}

type SessionLike = { started_at: string; duration_minutes: number }
type TaskLike = { completed_at: string | null }

// The set of days (local dates) that meet the rule
export function qualifyingDays(sessions: SessionLike[], tasks: TaskLike[], rule: StreakRule) {
  const minutes = minutesByDay(sessions)

  const sessionCount = new Map<string, number>()
  for (const s of sessions) {
    const key = dayKey(new Date(s.started_at))
    sessionCount.set(key, (sessionCount.get(key) ?? 0) + 1)
  }

  const taskCount = new Map<string, number>()
  for (const t of tasks) {
    if (!t.completed_at) continue
    const key = dayKey(new Date(t.completed_at))
    taskCount.set(key, (taskCount.get(key) ?? 0) + 1)
  }

  const result = new Set<string>()
  for (const day of new Set([...minutes.keys(), ...taskCount.keys()])) {
    const checks: boolean[] = []
    if (rule.minutes > 0) checks.push((minutes.get(day) ?? 0) >= rule.minutes)
    if (rule.sessions > 0) checks.push((sessionCount.get(day) ?? 0) >= rule.sessions)
    if (rule.tasks > 0) checks.push((taskCount.get(day) ?? 0) >= rule.tasks)
    const met = rule.match === "all" ? checks.every(Boolean) : checks.some(Boolean)
    if (checks.length > 0 && met) result.add(day)
  }
  return result
}

// "2026-12-04" -> whole-day number, so two dates can be compared without DST problems
const dayNumber = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

export function streakFromDays(days: Set<string>, now = new Date()) {
  // Count back from today. If today's goal is not met yet, start from yesterday,
  // so the streak is not shown as broken until the day is over.
  const studiedToday = days.has(dayKey(now))
  const cursor = new Date(now)
  if (!studiedToday) cursor.setDate(cursor.getDate() - 1)
  let current = 0
  while (days.has(dayKey(cursor))) {
    current++
    cursor.setDate(cursor.getDate() - 1)
  }

  let longest = 0
  let run = 0
  let prev: number | null = null
  for (const key of [...days].sort()) {
    const n = dayNumber(key)
    run = prev !== null && n - prev === 1 ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = n
  }

  return { current, longest, studiedToday, activeDays: days.size }
}

export function describeRule(rule: StreakRule) {
  const goals: string[] = []
  if (rule.minutes > 0) goals.push(`${rule.minutes} minutes of focus`)
  if (rule.sessions > 0) goals.push(`${rule.sessions} focus session${rule.sessions === 1 ? "" : "s"}`)
  if (rule.tasks > 0) goals.push(`${rule.tasks} task${rule.tasks === 1 ? "" : "s"}`)

  const word = rule.match === "all" ? "and" : "or"
  const list =
    goals.length > 1 ? `${goals.slice(0, -1).join(", ")} ${word} ${goals[goals.length - 1]}` : goals[0]

  return `A day counts when you finish ${list}${rule.tasks > 0 ? " (tasks are marked done)" : ""}.`
}