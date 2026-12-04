import type { Metadata } from "next"
import { display, mono } from "@/components/landing/shared"
import { SiteHeader } from "@/components/landing/site-header"
import { Hero } from "@/components/landing/hero"
import { ReviewForm } from "@/components/landing/review-form"
import { Bio } from "@/components/landing/bio"
import { Closing } from "@/components/landing/closing"
import { SiteFooter } from "@/components/landing/site-footer"
import { Faq } from "@/components/landing/faq"   

export const metadata: Metadata = {
  title: "Project A: study in sessions",
  description: "A study dashboard with a Pomodoro timer, tasks, a calendar, a streak and analytics.",
}

export default function Home() {
  return (
    <div className={`${display.variable} ${mono.variable} bg-lp-page font-lp-mono text-base leading-relaxed text-lp-text`}>
      <SiteHeader />
      <main>
        <Hero />
        <ReviewForm />
        <Faq />
        <Bio />
        <Closing />
      </main>
      <SiteFooter />
    </div>
  )
}