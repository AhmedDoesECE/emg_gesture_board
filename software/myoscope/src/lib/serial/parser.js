/**
 * Parses one CSV sample line from the board (or mock generator).
 *
 * Contract:
 *   timestamp_ms,ch1,ch2,gesture_id,confidence
 * Example:
 *   1234,2048,1980,2,0.91
 *
 * Returns null for blank lines, comments (#), or malformed rows so a bad
 * line never crashes the live stream.
 */

export const SERIAL_BAUD = 115200
export const ADC_MAX = 4095
export const NOMINAL_SAMPLE_RATE_HZ = 1000

export function parseSampleLine(line) {
  if (!line) return null
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) return null

  const parts = trimmed.split(',')
  if (parts.length < 5) return null

  const timestampMs = Number(parts[0])
  const ch1 = Number(parts[1])
  const ch2 = Number(parts[2])
  const gestureId = Number(parts[3])
  const confidence = Number(parts[4])

  // Reject NaN / Infinity so downstream ring buffers stay numeric.
  if (![timestampMs, ch1, ch2, gestureId, confidence].every(Number.isFinite)) {
    return null
  }

  return {
    timestampMs,
    ch1,
    ch2,
    gestureId: Math.trunc(gestureId),
    confidence,
  }
}

/**
 * Serial ports deliver bytes in arbitrary chunks — not one line per read.
 * This helper accumulates text and yields complete lines as they arrive.
 */
export function createLineSplitter(onLine) {
  let buffer = ''

  return {
    push(chunk) {
      buffer += chunk
      let newlineIndex = buffer.indexOf('\n')
      while (newlineIndex !== -1) {
        const raw = buffer.slice(0, newlineIndex)
        buffer = buffer.slice(newlineIndex + 1)
        // Handle Windows-style \r\n by stripping trailing \r
        onLine(raw.replace(/\r$/, ''))
        newlineIndex = buffer.indexOf('\n')
      }
    },
    flush() {
      if (buffer.trim()) onLine(buffer.replace(/\r$/, ''))
      buffer = ''
    },
    reset() {
      buffer = ''
    },
  }
}
