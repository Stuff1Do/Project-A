type SessionLike = { started_at: string; duration_minutes: number }

// Local date, not UTC, so a session at 11pm counts for that day
export const dayKey = (d: Date) => d.toLocaleDateString("en-CA")

export function todayStats(sessions: SessionLike[]) {
  const today = dayKey(new Date())
  const todays = sessions.filter((s) => dayKey(new Date(s.started_at)) === today)
  return {
    count: todays.length,
    minutes: todays.reduce((sum, s) => sum + s.duration_minutes, 0),
  }
}