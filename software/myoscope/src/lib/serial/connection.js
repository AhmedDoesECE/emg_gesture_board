import { SERIAL_BAUD, createLineSplitter, parseSampleLine } from './parser.js'

/**
 * Web Serial connection for the EMG board.
 *
 * Browser support: Chromium-based desktops (Chrome, Edge). Safari/Firefox
 * and most mobile browsers do not expose navigator.serial.
 *
 * Flow:
 * 1. User gesture → requestPort() (browser picker)
 * 2. open({ baudRate: 115200 })
 * 3. Read loop with TextDecoderStream → line splitter → parseSampleLine
 * 4. close() on disconnect
 */

export function isWebSerialSupported() {
  return typeof navigator !== 'undefined' && 'serial' in navigator
}

export class SerialConnection {
  constructor({ onSample, onStatus, onError } = {}) {
    this.onSample = onSample
    this.onStatus = onStatus
    this.onError = onError
    this.port = null
    this.reader = null
    this.abortController = null
    this.connected = false
  }

  async connect() {
    if (!isWebSerialSupported()) {
      const err = new Error('Web Serial API is not available in this browser. Use Chrome or Edge on desktop.')
      this.onError?.(err)
      throw err
    }

    // Must be called from a user gesture (button click).
    const port = await navigator.serial.requestPort()
    await port.open({ baudRate: SERIAL_BAUD })

    this.port = port
    this.connected = true
    this.onStatus?.({ connected: true, source: 'serial' })

    this.abortController = new AbortController()
    this.#startReadLoop()
    return port
  }

  async #startReadLoop() {
    const decoder = new TextDecoderStream()
    // pipeThrough turns the byte stream into a text stream.
    const input = this.port.readable.pipeThrough(decoder)
    this.reader = input.getReader()

    const splitter = createLineSplitter((line) => {
      const sample = parseSampleLine(line)
      if (sample) this.onSample?.(sample)
    })

    try {
      while (true) {
        const { value, done } = await this.reader.read()
        if (done) break
        splitter.push(value)
      }
    } catch (err) {
      // AbortError is expected when we intentionally disconnect.
      if (err?.name !== 'AbortError') {
        this.onError?.(err)
      }
    } finally {
      splitter.flush()
      this.connected = false
      this.onStatus?.({ connected: false, source: 'serial' })
    }
  }

  async disconnect() {
    try {
      await this.reader?.cancel()
    } catch {
      // ignore cancel races
    }
    this.reader = null

    try {
      await this.port?.close()
    } catch {
      // ignore close races
    }
    this.port = null
    this.connected = false
    this.onStatus?.({ connected: false, source: 'serial' })
  }
}
