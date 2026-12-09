"use client"

import { useState } from "react"
import Link from "next/link"
import { FaGithub } from "react-icons/fa"
import { FcGoogle } from "react-icons/fc"
import { createClient } from "@/lib/supabase/client"
import { btnGhost, btnPrimary, display, mono } from "@/components/landing/shared"

type Provider = "github" | "google"
type Mode = "signin" | "signup"

const field =
  "min-h-12 w-full border border-lp-muted/60 bg-lp-page px-4 text-lp-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState<"password" | Provider | null>(null)
  const [error, setError] = useState("")
  const [info, setInfo] = useState("")

  const busy = pending !== null

  function switchMode(next: Mode) {
    setMode(next)
    setError("")
    setInfo("")
  }

  async function signInWithProvider(provider: Provider) {
    setPending(provider)
    setError("")
    setInfo("")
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending("password")
    setError("")
    setInfo("")
    const supabase = createClient()

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        setError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message)
        setPending(null)
        return
      }
      // A full page load makes sure the server and the cached user both see the new session
      window.location.assign("/tasks")
      return
    }

    const trimmedName = name.trim()
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: trimmedName ? { full_name: trimmedName, name: trimmedName } : undefined,
      },
    })
    setPending(null)

    if (error) {
      setError(error.message)
      return
    }
    // For an address that already has an account, Supabase answers with no identities instead of an error
    if (data.user && data.user.identities?.length === 0) {
      setError("An account with this email already exists. Try signing in.")
      return
    }
    // A session means email confirmation is off, so the account is ready
    if (data.session) {
      window.location.assign("/tasks")
      return
    }
    setInfo("Check your email to confirm your account, then sign in.")
    setPassword("")
  }

  const signup = mode === "signup"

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
          <h2 className="sr-only">Sign in to Project A</h2>

          <div role="group" aria-label="Sign in or create an account" className="mb-6 flex gap-6">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => switchMode(m)}
                className={`min-h-11 border-b-2 font-lp-display text-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text ${
                  mode === m ? "border-lp-text text-lp-text" : "border-transparent text-lp-muted hover:text-lp-text"
                }`}
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
            {signup && (
              <div>
                <label htmlFor="auth-name" className="mb-2 block text-sm text-lp-text2">Name</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={field}
                />
              </div>
            )}
            <div>
              <label htmlFor="auth-email" className="mb-2 block text-sm text-lp-text2">Email</label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="mb-2 block text-sm text-lp-text2">Password</label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={signup ? 8 : undefined}
                autoComplete={signup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
              />
              {signup && <p className="mt-2 text-sm text-lp-muted">At least 8 characters.</p>}
            </div>

            <button type="submit" disabled={busy} className={`${btnPrimary} min-h-12 w-full disabled:opacity-60`}>
              {pending === "password" ? "Please wait..." : signup ? "Create account" : "Sign in"}
            </button>
          </form>

          <p role="alert" className="mt-4 min-h-5 text-sm text-red-300">{error}</p>
          <p role="status" className="text-sm text-lp-text">{info}</p>

          <p className="mb-3 mt-6 text-sm text-lp-muted">Or continue with</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => signInWithProvider("github")}
              disabled={busy}
              className={`${btnGhost} min-h-12 gap-3 disabled:opacity-60`}
            >
              <FaGithub className="size-5" aria-hidden="true" />
              {pending === "github" ? "Redirecting..." : "GitHub"}
            </button>
            <button
              type="button"
              onClick={() => signInWithProvider("google")}
              disabled={busy}
              className={`${btnGhost} min-h-12 gap-3 disabled:opacity-60`}
            >
              <FcGoogle className="size-5" aria-hidden="true" />
              {pending === "google" ? "Redirecting..." : "Google"}
            </button>
          </div>

          <p className="mt-6 text-sm text-lp-muted">Your tasks and sessions are visible only to you.</p>
        </div>
      </section>
    </main>
  )
}