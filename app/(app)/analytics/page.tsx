import { AnalyticsView } from "@/components/analytics/analytics-view"

export default function AnalyticsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <AnalyticsView />
    </div>
  )
}