import { Timer } from "@/components/timer/timer"

export default function TimerPage() {
  return (
    <div className="mx-auto w-full max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Timer</h1>
      <Timer />
    </div>
  )
}