// Fake EMG at ~1 kHz: quiet baseline, big noisy bursts while Space is held.
export function startMock(onSamples, fs = 1000) {
  let clench = false
  const down = (e) => { if (e.code === 'Space') clench = true }
  const up = (e) => { if (e.code === 'Space') clench = false }
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)

  let last = performance.now()
  let carry = 0
  const timer = setInterval(() => {
    const now = performance.now()
    carry += ((now - last) * fs) / 1000   // how many samples are "due"
    last = now
    const n = Math.floor(carry)
    carry -= n

    const out = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const noise = Math.random() + Math.random() + Math.random() + Math.random() - 2
      out[i] = 1650 + noise * (clench ? 300 : 8)   // mV, like the real board
    }
    onSamples(out)
  }, 20)

  return () => {                          // cleanup: stop everything
    clearInterval(timer)
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
  }
}