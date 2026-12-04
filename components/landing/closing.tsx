import Link from "next/link"
import { band, btnGhost, btnPrimary, h2, wrap } from "./shared"

export function Closing() {
  return (
    <section aria-labelledby="closing-title" className={`bg-lp-page ${band}`}>
      <div className={wrap}>
        <div className="grid gap-8 bg-lp-alt px-6 py-12 sm:px-12 lg:grid-cols-[1fr_auto] lg:items-end lg:py-16">
          <div>
            <h2 id="closing-title" className={h2}>Start your first session</h2>
            <p className="mt-4 max-w-[48ch] text-lp-text2">
              Sign in, add a task and run one focus session. Your streak starts today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth" className={btnPrimary}>Start studying</Link>
            <a href="#faq" className={btnGhost}>How it works</a>
          </div>
        </div>
      </div>
    </section>
  )
}