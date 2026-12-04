import { band, btnGhost, btnPrimary, h2, wrap } from "./shared"

export function Bio() {
  return (
    <section id="about" aria-labelledby="about-title" className={`bg-lp-alt ${band}`}>
      <div className={`${wrap} grid gap-10 lg:grid-cols-[5fr_4fr] lg:items-center lg:gap-16`}>
        <div>
          <h2 id="about-title" className={`${h2} mb-6`}>Built for a course, made to be used</h2>
          <p className="max-w-[52ch] text-lp-text2">
            Project A started as a CMSC 128 course project: a study dashboard that keeps the timer, the task list and the calendar in one place, with a streak and charts that show how the work is going.
          </p>
        </div>
        <div className="bg-lp-inset">
          {/* Placeholder portrait: swap for a real photo */}
          <div aria-hidden="true" className="flex aspect-[4/3] items-center justify-center bg-lp-surface font-lp-display text-[120px] font-medium leading-none">x</div>
          <div className="p-6 sm:p-8">
            <h3 className="font-lp-display text-2xl font-medium">Xeon</h3>
            <p className="mt-1 text-lp-muted">Student developer</p>
            <p className="mt-4 text-lp-text2">Designs, builds and tests Project A with Next.js, Supabase and Tailwind.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="https://github.com/Stuff1Do" className={btnPrimary}>View on GitHub</a>
              <a href="#faq" className={btnGhost}>How it works</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}