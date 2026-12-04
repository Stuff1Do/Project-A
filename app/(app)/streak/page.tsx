import { StreakView } from "@/components/streak/streak-view"

export default function StreakPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Streak</h1>
      <StreakView />
    </div>
  )
}