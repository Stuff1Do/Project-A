import { Host_Grotesk, IBM_Plex_Mono } from "next/font/google"

export const display = Host_Grotesk({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-host-grotesk" })
export const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" })

export const wrap = "mx-auto w-full max-w-[1440px] px-5 sm:px-6"
export const band = "pb-8 pt-11 lg:pb-11 lg:pt-16"
export const h2 = "font-lp-display text-[clamp(36px,2.2vw+28px,56px)] font-medium leading-[1.05] tracking-tight"

const btn =
  "inline-flex min-h-11 items-center justify-center border px-5 font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-lp-text"
export const btnPrimary = `${btn} border-lp-action bg-lp-action text-lp-ink hover:bg-white`
export const btnGhost = `${btn} border-lp-text2 text-lp-text hover:bg-white/10`
export const btnDark = `${btn} border-lp-ink bg-lp-ink text-lp-text hover:bg-black/80 focus-visible:outline-lp-ink`