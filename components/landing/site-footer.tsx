import Link from "next/link"
import { wrap } from "./shared"

const columns = [
  ["Product", [["Timer", "/timer"], ["Tasks", "/tasks"], ["Calendar", "/calendar"], ["Streak", "/streak"], ["Analytics", "/analytics"]]],
  ["On this page", [["Newsletter", "#newsletter"], ["Questions", "#faq"], ["About", "#about"]]],
  ["Account", [["Sign in", "/auth"], ["Open app", "/tasks"]]],
] as const

export function SiteFooter() {
  return (
    <footer className="bg-lp-light pb-8 pt-11 text-lp-ink lg:pt-16">
      <div className={wrap}>
        <div className="grid gap-8 sm:grid-cols-3">
          {columns.map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-3 font-lp-display text-lg font-semibold">{title}</h2>
              <ul>
                {items.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="inline-block py-1 underline-offset-4 hover:underline">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-16 font-lp-display text-[clamp(64px,17vw,260px)] font-semibold leading-[0.85] tracking-tighter">
          Project A
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm">
          <a href="https://github.com/Stuff1Do" className="underline underline-offset-4">GitHub</a>
          <p>© 2026 Project A</p>
          <p className="text-lp-ink/80">A course project.</p>
        </div>
      </div>
    </footer>
  )
}