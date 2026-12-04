"use client"

import Link from "next/link"
import useUser from "@/app/hook/useUser"
import { btnGhost, btnPrimary, wrap } from "./shared"

const links = [
  ["Newsletter", "#newsletter"],
  ["Questions", "#faq"],
  ["About", "#about"],
]

export function SiteHeader() {
  const { data: user, isPending } = useUser()
  const signedIn = !!user?.id

  return (
    <header className="bg-lp-page pt-6 sm:pt-8">
      <div className={wrap}>
        <Link href="/" className="inline-block py-1 font-lp-display text-[40px] font-semibold leading-none tracking-tight">
          Project A+
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-7 pt-6">
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-lp-text2">
            {links.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="inline-block py-1.5 underline-offset-8 hover:text-lp-text hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          {/* invisible (not removed) while loading, so the header never shifts */}
          <div className={`flex flex-wrap gap-3 ${isPending ? "invisible" : ""}`}>
            {signedIn ? (
              <Link href="/tasks" className={btnPrimary}>Open app</Link>
            ) : (
              <>
                <Link href="/auth" className={btnGhost}>Sign in</Link>
                <Link href="/auth" className={btnPrimary}>Start studying</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}