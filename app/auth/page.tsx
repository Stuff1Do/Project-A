"use client"

import { useState } from "react"
import Link from "next/link"
import { FaGithub } from "react-icons/fa"
import { FcGoogle } from "react-icons/fc"
import { createClient } from "@/lib/supabase/client"
import { btnPrimary, display, mono } from "@/components/landing/shared"

type Provider = "github" | "google"

export default function AuthPage() {
  const [pending, setPending] = useState<Provider | null>(null)
  const [error, setError] = useState("")

  async function signIn(provider: Provider) {
    setPending(provider)
    setError("")
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    // On success the browser leaves this page, so only a failure needs handling
    if (error) {
      setError("Could not start sign in. Try again in a moment.")
      setPending(null)
    }
  }

  const button = `${btnPrimary} min-h-12 w-full gap-3 disabled:opacity-60`

  return (
    <main
      className={`${display.variable} ${mono.variable} grid min-h-svh bg-lp-page font-lp-mono leading-relaxed text-lp-text lg:grid-cols-2`}
    >
      <section className="flex flex-col justify-between gap-10 px-5 py-8 sm:px-8 lg:gap-16 lg:px-12 lg:py-12">
        <Link
          href="/"
          className="w-fit py-1 font-lp-display text-[28px] font-semibold leading-none tracking-tight focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-lp-text"
        >
          Project A
        </Link>

        <div>
          <h1 className="mb-6 font-lp-display text-[clamp(44px,3.1vw+30px,67px)] font-medium leading-[1.04] tracking-[-0.025em]">
            <span className="block">Study in sessions.</span>
            <span className="block">Finish what you start.</span>
          </h1>
          <p className="max-w-[44ch] text-lp-text2">
            Sign in to open your tasks, timer, calendar and streak.
          </p>
        </div>

        <p className="hidden text-sm text-lp-muted lg:block">A course project.</p>
      </section>

      <section className="flex items-center bg-lp-alt px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <h2 className="mb-2 font-lp-display text-3xl font-medium">Sign in</h2>
          <p className="mb-8 text-lp-text2">New here? Signing in creates your account.</p>

          <div className="grid gap-3">
            <button type="button" onClick={() => signIn("github")} disabled={pending !== null} className={button}>
              <FaGithub className="size-5" aria-hidden="true" />
              {pending === "github" ? "Redirecting..." : "Continue with GitHub"}
            </button>
            <button type="button" onClick={() => signIn("google")} disabled={pending !== null} className={button}>
              <FcGoogle className="size-5" aria-hidden="true" />
              {pending === "google" ? "Redirecting..." : "Continue with Google"}
            </button>
          </div>

          <p role="alert" className="mt-4 min-h-5 text-sm text-red-300">{error}</p>
          <p className="mt-4 text-sm text-lp-muted">Your tasks and sessions are visible only to you.</p>
        </div>
      </section>
    </main>
  )
}