"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { band, btnDark, h2, wrap } from "./shared"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState("")

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSending(true)
    const { error } = await createClient()
      .from("newsletter_subscribers")
      .insert({ email: email.trim() })
    setSending(false)

    if (!error) setMessage("You are on the list. Thank you.")
    else if (error.code === "23505") setMessage("That address is already on the list.")
    else return setMessage("Could not subscribe. Check the address and try again.")
    setEmail("")
  }

  return (
    <section id="newsletter" className={`bg-lp-light text-lp-ink ${band}`}>
      <div className={`${wrap} grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-16`}>
        <div>
          <h2 className={h2}>Get new study notes by email</h2>
          <p className="mt-4 max-w-[48ch] text-lp-ink/80">
           Short notes on studying in sessions, planning tasks and keeping a streak, sent when there is something worth sharing.
          </p>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="nl-email" className="mb-2 block font-medium">Email address</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="nl-email" type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="min-h-11 flex-1 border border-lp-ink bg-white px-4 text-lp-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-ink"
            />
            <button type="submit" disabled={sending} className={`${btnDark} disabled:opacity-60`}>
              Subscribe
            </button>
          </div>
          <p className="mt-3 text-sm text-lp-ink/80">We store your email only to send these notes.</p>
          <p role="status" className="mt-2 min-h-5 text-sm font-medium">{message}</p>
        </form>
      </div>
    </section>
  )
}