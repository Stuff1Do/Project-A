import { display, mono } from "@/components/landing/shared"
import { AnalyticsView } from "@/components/analytics/analytics-view"

export default function AnalyticsPage() {
  return (
    // Negative margins cancel the layout's padding so the ground fills the whole area
    <div
      className={`${display.variable} ${mono.variable} -m-4 min-h-[calc(100svh-3rem)] bg-lp-page p-4 font-lp-mono leading-relaxed text-lp-text md:-m-6 md:p-6`}
    >
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <h1 className="font-lp-display text-[clamp(40px,2.4vw+30px,56px)] font-medium leading-[1.05] tracking-tight">
          Analytics
        </h1>
        <AnalyticsView />
      </div>
    </div>
  )
}