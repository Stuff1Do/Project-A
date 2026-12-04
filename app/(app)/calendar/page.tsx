import { TaskCalendar } from "@/components/calendar/task-calendar"

export default function CalendarPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Calendar</h1>
      <TaskCalendar />
    </div>
  )
}