"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { band, btnDark, h2, wrap } from "./shared"

const field =
  "w-full border border-lp-ink bg-white px-4 text-lp-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-ink"

export function ReviewForm() {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [name, setName] = useState("")
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState("")

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (rating === 0) return setMessage("Choose a rating from 1 to 5 stars.")

    setSending(true)
    setMessage("")
    const { error } = await createClient()
      .from("reviews")
      .insert({ rating, comment: comment.trim(), name: name.trim() || null })
    setSending(false)

    if (error) return setMessage("Could not send your review. Try again in a moment.")
    setMessage("Thank you. Your review was sent.")
    setRating(0)
    setComment("")
    setName("")
  }

  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`bg-lp-light text-lp-ink ${band}`}>
      <div className={`${wrap} grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-16`}>
        <div>
          <h2 id="reviews-title" className={h2}>Tell us what you think of Project A</h2>
          <p className="mt-4 max-w-[48ch] text-lp-ink/80">
            Help us improve the app.
          </p>
        </div>

        <form onSubmit={submit}>
          

          <label htmlFor="review-comment" className="mb-2 block font-medium">Your review</label>
          <textarea
            id="review-comment"
            required
            minLength={5}
            maxLength={500}
            rows={5}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={`${field} mb-5 resize-y py-3`}
          />

          <label htmlFor="review-name" className="mb-2 block font-medium">Name (optional)</label>
          <input
            id="review-name"
            type="text"
            maxLength={60}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${field} mb-3 min-h-11`}
          />
          <p className="mb-5 text-sm text-lp-ink/80">Leave the name blank to review anonymously.</p>

          <button type="submit" disabled={sending} className={`${btnDark} disabled:opacity-60`}>
            Send review
          </button>
          <p role="status" className="mt-3 min-h-5 text-sm font-medium">{message}</p>
        </form>
      </div>
    </section>
  )
}