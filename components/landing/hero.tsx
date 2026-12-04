import Link from "next/link"
import { band, btnGhost, btnPrimary, wrap } from "./shared"

const facts = [
  ["25:00", "default focus session, adjustable in settings"],
  ["5", "tools in one place: timer, tasks, calendar, streak and analytics"],
  ["4", "focus sessions before a long break"],
]

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className={`bg-lp-alt ${band} flex min-h-[85vh] items-center py-24 lg:py-32`}>
      <div className={`${wrap} grid gap-12 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16`}>
        <div>
          <h1 id="hero-title" className="mb-8 font-lp-display text-[clamp(50px,3.1vw+38px,67px)] font-medium leading-[1.04] tracking-[-0.025em]">
            <span className="block">Study in sessions.</span>
            <span className="block">Finish what you start.</span>
          </h1>
          <p className="mb-10 max-w-[52ch] text-lp-text2">
            Project A puts a Pomodoro timer, a task list, a calendar and a study streak in one dashboard, so the work and the time you give it stay together.
          </p>
          <div className="mb-7 flex flex-wrap gap-3">
            <Link href="/auth" className={btnPrimary}>Start studying</Link>
            <a href="#faq" className={btnGhost}>How it works</a>
          </div>
          <p className="max-w-[56ch] text-sm text-lp-muted">
            Sign in with GitHub or Google. Your tasks and sessions are visible only to you.
          </p>
        </div>
        <dl aria-label="Project A" className="grid gap-2">
            <dl aria-label="Project A" className="grid gap-2">
                <div className="grid gap-2 bg-lp-inset px-5 py-4 sm:grid-cols-[10.5rem_1fr] sm:items-center sm:gap-4 sm:px-6 sm:py-5">
                    <dt className="font-lp-display text-5xl font-medium leading-none tracking-tight tabular-nums sm:text-center sm:text-[56px]">50:00</dt>
                    <dd className="text-[15px] leading-snug text-lp-text2">default focus session, adjustable in settings</dd>
                </div>

                <div className="grid gap-2 bg-lp-inset px-5 py-4 sm:grid-cols-[10.5rem_1fr] sm:items-center sm:gap-4 sm:px-6 sm:py-5">
                    <dt className="font-lp-display text-5xl font-medium leading-none tracking-tight tabular-nums sm:text-center sm:text-[56px]">5</dt>
                    <dd className="text-[15px] leading-snug text-lp-text2">tools in one place: timer, tasks, calendar, streak and analytics</dd>
                </div>

                <div className="grid gap-2 bg-lp-inset px-5 py-4 sm:grid-cols-[10.5rem_1fr] sm:items-center sm:gap-4 sm:px-6 sm:py-5">
                    <dt className="font-lp-display text-5xl font-medium leading-none tracking-tight tabular-nums sm:text-center sm:text-[56px]">4</dt>
                    <dd className="text-[15px] leading-snug text-lp-text2">focus sessions before a long break</dd>
                </div>
             </dl>
        </dl>
      </div>
    </section>
  )
}