// A short chime made with the Web Audio API, so no sound file is needed.
// Browsers only allow sound after the person has interacted with the page,
// so unlockAudio() is called from clicks such as Start.
let ctx: AudioContext | null = null

export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === "suspended") void ctx.resume()
  } catch {}
}

// A focus session that ends gets three rising notes; a break that ends gets two falling ones
export function playChime(endedMode: string) {
  try {
    unlockAudio()
    const c = ctx
    if (!c) return

    const notes = endedMode === "focus" ? [659.25, 783.99, 1046.5] : [783.99, 523.25]
    const now = c.currentTime

    notes.forEach((frequency, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      const start = now + i * 0.2

      osc.type = "sine"
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1)

      osc.connect(gain).connect(c.destination)
      osc.start(start)
      osc.stop(start + 1.1)
    })
  } catch {}
}