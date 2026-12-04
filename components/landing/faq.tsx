import { band, h2, wrap } from "./shared"

const questions = [
  ["Is it free?", "Yes. Project A is a course project and has no paid plans."],
  ["How do I sign in?", "With a GitHub or Google account. There is no password to create."],
  ["Who can see my tasks and sessions?", "Only you. Each account can read only its own data."],
  [
    "Can I change the timer lengths?",
    "Yes. Open the settings on the timer page to set focus and break lengths, how often a long break comes and whether the next timer starts by itself. Settings are saved in your browser, so they do not follow you to another device.",
  ],
  [
    "How is the streak counted?",
    "A day counts when you finish at least one focus session. Finish one every day and the streak grows. Miss a whole day and it resets.",
  ],
  [
    "What if I stop a session early?",
    "Only completed focus sessions are saved, so a session you reset or abandon does not count toward your streak or stats.",
  ],
]

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className={`bg-lp-page ${band}`}>
      <div className={wrap}>
        <h2 id="faq-title" className={`${h2} mb-10`}>Good questions</h2>
        <dl className="space-y-10 md:columns-2 md:gap-x-16">
          {questions.map(([q, a]) => (
            <div key={q} className="break-inside-avoid">
              <dt className="font-lp-display text-lg font-medium leading-snug">{q}</dt>
              <dd className="mt-3 max-w-[52ch] text-lp-text2">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}