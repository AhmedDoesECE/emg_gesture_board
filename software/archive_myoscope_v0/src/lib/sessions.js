import { NOMINAL_SAMPLE_RATE_HZ } from './serial/parser.js'
import { isSupabaseConfigured, supabase } from './supabase.js'

/**
 * Recording helpers: buffer samples in memory, then upload a compact binary
 * waveform + Postgres metadata when the user stops.
 *
 * Binary format (little-endian):
 *   uint32 magic 0x4D594F31 ("MYO1")
 *   uint32 sampleCount
 *   uint32 sampleRateHz
 *   then sampleCount × (int16 ch1, int16 ch2) interleaved
 */

const MAGIC = 0x4d594f31

export function encodeWaveformBinary(samples, sampleRateHz = NOMINAL_SAMPLE_RATE_HZ) {
  const count = samples.length
  const bytes = new ArrayBuffer(12 + count * 4)
  const view = new DataView(bytes)
  view.setUint32(0, MAGIC, true)
  view.setUint32(4, count, true)
  view.setUint32(8, sampleRateHz, true)
  let offset = 12
  for (let i = 0; i < count; i += 1) {
    view.setInt16(offset, samples[i].ch1, true)
    view.setInt16(offset + 2, samples[i].ch2, true)
    offset += 4
  }
  return bytes
}

export function decodeWaveformBinary(buffer) {
  const view = new DataView(buffer)
  const magic = view.getUint32(0, true)
  if (magic !== MAGIC) throw new Error('Unrecognized waveform file')
  const count = view.getUint32(4, true)
  const sampleRateHz = view.getUint32(8, true)
  const samples = new Array(count)
  let offset = 12
  for (let i = 0; i < count; i += 1) {
    samples[i] = {
      timestampMs: i, // reconstruct at 1 ms/sample for 1 kHz
      ch1: view.getInt16(offset, true),
      ch2: view.getInt16(offset + 2, true),
      gestureId: 0,
      confidence: 0,
    }
    offset += 4
  }
  return { samples, sampleRateHz }
}

export function computeMetrics(samples, gestureEvents) {
  if (!samples.length) {
    return {
      ch1_mean: 0,
      ch1_rms: 0,
      ch1_peak: 0,
      ch2_mean: 0,
      ch2_rms: 0,
      ch2_peak: 0,
      quality_score: 0,
      gesture_counts: {},
    }
  }

  let s1 = 0
  let s2 = 0
  let q1 = 0
  let q2 = 0
  let p1 = 0
  let p2 = 0
  const mid = 2048

  for (const s of samples) {
    const d1 = s.ch1 - mid
    const d2 = s.ch2 - mid
    s1 += s.ch1
    s2 += s.ch2
    q1 += d1 * d1
    q2 += d2 * d2
    p1 = Math.max(p1, Math.abs(d1))
    p2 = Math.max(p2, Math.abs(d2))
  }

  const n = samples.length
  const gesture_counts = {}
  for (const e of gestureEvents) {
    gesture_counts[e.gesture_id] = (gesture_counts[e.gesture_id] || 0) + 1
  }

  // Quality: prefer mid-range RMS without clipping (peak near 2048 is bad).
  const rms1 = Math.sqrt(q1 / n)
  const quality = Math.max(0, Math.min(1, 1 - Math.max(p1, p2) / 2048 + rms1 / 400))

  return {
    ch1_mean: s1 / n,
    ch1_rms: rms1,
    ch1_peak: p1,
    ch2_mean: s2 / n,
    ch2_rms: Math.sqrt(q2 / n),
    ch2_peak: p2,
    quality_score: Number(quality.toFixed(3)),
    gesture_counts,
  }
}

/**
 * Compress gesture stream: emit an event when gesture_id changes, plus a
 * heartbeat every ~100 ms so confidence trends are reconstructable.
 */
export function buildGestureEvents(samples) {
  const events = []
  if (!samples.length) return events
  let lastId = null
  let lastEmit = -999
  for (const s of samples) {
    const changed = s.gestureId !== lastId
    const heartbeat = s.timestampMs - lastEmit >= 100
    if (changed || heartbeat) {
      events.push({
        t_ms: s.timestampMs,
        gesture_id: s.gestureId,
        confidence: s.confidence,
      })
      lastId = s.gestureId
      lastEmit = s.timestampMs
    }
  }
  return events
}

export async function saveSession({
  samples,
  source,
  deviceInfo = {},
  userId,
}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
  if (!userId) {
    throw new Error('Sign in to save sessions.')
  }

  const gestureEvents = buildGestureEvents(samples)
  const metrics = computeMetrics(samples, gestureEvents)
  const durationMs = samples.length
    ? samples[samples.length - 1].timestampMs - samples[0].timestampMs
    : 0

  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .insert({
      user_id: userId,
      device_info: deviceInfo,
      duration_ms: durationMs,
      sample_rate: NOMINAL_SAMPLE_RATE_HZ,
      source,
      notes: null,
    })
    .select()
    .single()

  if (sessionError) throw sessionError

  const path = `${userId}/${session.id}.bin`
  const binary = encodeWaveformBinary(samples)
  const { error: uploadError } = await supabase.storage
    .from('session-waveforms')
    .upload(path, binary, {
      contentType: 'application/octet-stream',
      upsert: false,
    })

  if (uploadError) throw uploadError

  await supabase.from('sessions').update({ storage_path: path }).eq('id', session.id)

  if (gestureEvents.length) {
    const rows = gestureEvents.map((e) => ({
      session_id: session.id,
      t_ms: e.t_ms,
      gesture_id: e.gesture_id,
      confidence: e.confidence,
    }))
    // Batch insert in chunks to avoid payload limits
    const chunk = 500
    for (let i = 0; i < rows.length; i += chunk) {
      const { error } = await supabase.from('session_gesture_events').insert(rows.slice(i, i + chunk))
      if (error) throw error
    }
  }

  const { error: metricsError } = await supabase.from('session_metrics').insert({
    session_id: session.id,
    ...metrics,
  })
  if (metricsError) throw metricsError

  return { ...session, storage_path: path, metrics }
}

export async function loadSessionWaveform(storagePath) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.storage.from('session-waveforms').download(storagePath)
  if (error) throw error
  const buffer = await data.arrayBuffer()
  return decodeWaveformBinary(buffer)
}
