import { NOMINAL_SAMPLE_RATE_HZ } from './parser.js'

/**
 * Emits fake CSV-compatible sample objects at ~1000 Hz so the dashboard
 * can be developed and demoed before board firmware exists.
 *
 * The waveform is a mid-rail bias (2048) plus a quiet noise floor, with
 * occasional gesture "bursts" that raise amplitude and change gesture_id.
 * Confidence tracks how strong the current burst is.
 *
 * Important: we do NOT emit one setTimeout per sample (that would flood
 * the event loop). Instead we schedule ~60 ticks/sec and emit a batch of
 * samples per tick to approximate 1000 Hz throughput.
 */

const MID = 2048
const BATCH_HZ = 60

export class MockGenerator {
  constructor({ onSample, onStatus } = {}) {
    this.onSample = onSample
    this.onStatus = onStatus
    this.running = false
    this.timer = null
    this.t0 = 0
    this.sampleIndex = 0
    this.gestureId = 0
    this.burstUntil = 0
  }

  start() {
    if (this.running) return
    this.running = true
    this.t0 = performance.now()
    this.sampleIndex = 0
    this.onStatus?.({ connected: true, source: 'mock' })

    const samplesPerTick = Math.round(NOMINAL_SAMPLE_RATE_HZ / BATCH_HZ)
    const intervalMs = 1000 / BATCH_HZ

    this.timer = setInterval(() => {
      for (let i = 0; i < samplesPerTick; i += 1) {
        this.onSample?.(this.#nextSample())
      }
    }, intervalMs)
  }

  stop() {
    if (!this.running) return
    clearInterval(this.timer)
    this.timer = null
    this.running = false
    this.onStatus?.({ connected: false, source: 'mock' })
  }

  #nextSample() {
    const timestampMs = Math.round(this.sampleIndex) // 1 sample ≈ 1 ms at 1 kHz
    this.sampleIndex += 1

    // Every ~2.5 s, pick a non-rest gesture for ~800 ms.
    if (timestampMs >= this.burstUntil + 2500) {
      this.gestureId = 1 + Math.floor(Math.random() * 4) // 1–4
      this.burstUntil = timestampMs + 800
    }
    if (timestampMs > this.burstUntil) {
      this.gestureId = 0
    }

    const active = this.gestureId !== 0
    // Envelope: stronger during a burst; channel bias differs slightly.
    const envelope = active ? 280 + Math.sin(timestampMs / 40) * 80 : 25
    const noise1 = (Math.random() - 0.5) * envelope
    const noise2 = (Math.random() - 0.5) * (envelope * 0.85)
    // Low-frequency carrier so the plot looks like EMG, not pure white noise.
    const carrier = active ? Math.sin(timestampMs / 8) * envelope * 0.6 : 0

    const ch1 = clampAdc(MID + noise1 + carrier)
    const ch2 = clampAdc(MID + noise2 - carrier * 0.4)
    const confidence = active ? 0.72 + Math.random() * 0.25 : 0.9 + Math.random() * 0.08

    return {
      timestampMs,
      ch1,
      ch2,
      gestureId: this.gestureId,
      confidence: Math.min(0.99, confidence),
    }
  }
}

function clampAdc(v) {
  return Math.max(0, Math.min(4095, Math.round(v)))
}
