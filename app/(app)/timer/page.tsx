import { display, mono } from "@/components/landing/shared"
import { Timer } from "@/components/timer/timer"

export default function TimerPage() {
  return (
    // Negative margins cancel the layout's padding so the background fills the whole area.
    // The base layer is a dark teal glow; the image below covers it when the file exists.
    <div
      className={`${display.variable} ${mono.variable} relative isolate -m-4 min-h-[calc(100svh-3rem)] overflow-hidden bg-[#0b1418] bg-[radial-gradient(ellipse_at_top,#0a3a40,#0b1418_70%)] p-4 font-lp-mono leading-relaxed text-lp-text md:-m-6 md:p-6`}
    >

      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.6),rgb(0_0_0/0.8))]" />

      <div className="mx-auto w-full max-w-5xl space-y-3">
        <h1 className="font-lp-display text-[clamp(40px,2.4vw+30px,56px)] font-medium leading-[1.05] tracking-tight">
          Timer
        </h1>
        <Timer />
      </div>
    </div>
  )
}