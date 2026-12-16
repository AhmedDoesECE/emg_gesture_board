import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { SerialConnection, isWebSerialSupported } from '../lib/serial/connection.js'
import { MockGenerator } from '../lib/serial/mockGenerator.js'
import { RingBuffer } from '../lib/waveform/RingBuffer.js'

const SerialContext = createContext(null)

/**
 * Owns the live sample stream (Web Serial OR mock), a shared ring buffer
 * for the Canvas plotter, and optional recording into an in-memory array.
 *
 * Mock and Serial are independent toggles: only one source feeds the ring
 * buffer at a time (starting one stops the other).
 */
export function SerialProvider({ children }) {
  const ringRef = useRef(new RingBuffer(3000))
  const serialRef = useRef(null)
  const mockRef = useRef(null)
  const recordingRef = useRef(false)
  const recordBufferRef = useRef([])
  const listenersRef = useRef(new Set())
  // Keep calibration in a ref so emitSample doesn't recreate connections.
  const calibrationRef = useRef({ ch1Offset: 0, ch2Offset: 0, ready: false })

  const [serialConnected, setSerialConnected] = useState(false)
  const [mockActive, setMockActive] = useState(false)
  const [latestSample, setLatestSample] = useState(null)
  const [error, setError] = useState(null)
  const [recording, setRecording] = useState(false)
  const [calibration, setCalibration] = useState({ ch1Offset: 0, ch2Offset: 0, ready: false })

  const emitSample = useCallback((sample) => {
    const cal = calibrationRef.current
    const adjusted = {
      ...sample,
      ch1: sample.ch1 - cal.ch1Offset,
      ch2: sample.ch2 - cal.ch2Offset,
      rawCh1: sample.ch1,
      rawCh2: sample.ch2,
    }

    ringRef.current.push({
      timestampMs: sample.timestampMs,
      ch1: adjusted.ch1,
      ch2: adjusted.ch2,
      gestureId: sample.gestureId,
      confidence: sample.confidence,
    })

    setLatestSample(adjusted)

    if (recordingRef.current) {
      recordBufferRef.current.push(sample)
    }

    listenersRef.current.forEach((fn) => fn(adjusted))
  }, [])

  useEffect(() => {
    serialRef.current = new SerialConnection({
      onSample: (s) => emitSample(s),
      onStatus: ({ connected }) => setSerialConnected(connected),
      onError: (err) => setError(err.message || String(err)),
    })
    mockRef.current = new MockGenerator({
      onSample: (s) => emitSample(s),
      onStatus: ({ connected }) => setMockActive(connected),
    })

    return () => {
      serialRef.current?.disconnect()
      mockRef.current?.stop()
    }
  }, [emitSample])

  const connectSerial = useCallback(async () => {
    setError(null)
    mockRef.current?.stop()
    try {
      await serialRef.current.connect()
    } catch (err) {
      if (err?.name === 'NotFoundError') {
        setError('No serial port selected.')
      } else {
        setError(err.message || String(err))
      }
    }
  }, [])

  const disconnectSerial = useCallback(async () => {
    await serialRef.current?.disconnect()
  }, [])

  const startMock = useCallback(() => {
    setError(null)
    serialRef.current?.disconnect()
    ringRef.current.clear()
    mockRef.current?.start()
  }, [])

  const stopMock = useCallback(() => {
    mockRef.current?.stop()
  }, [])

  const toggleMock = useCallback(() => {
    if (mockRef.current?.running) stopMock()
    else startMock()
  }, [startMock, stopMock])

  const startRecording = useCallback(() => {
    recordBufferRef.current = []
    recordingRef.current = true
    setRecording(true)
  }, [])

  const stopRecording = useCallback(() => {
    recordingRef.current = false
    setRecording(false)
    return [...recordBufferRef.current]
  }, [])

  /**
   * Record ~1.5 s of quiet rest and store mean offsets so resting EMG
   * sits on the mid-rail line in the plotter.
   */
  const runCalibration = useCallback(async () => {
    const collected = []
    const handler = (s) => collected.push(s)
    listenersRef.current.add(handler)
    await new Promise((r) => setTimeout(r, 1500))
    listenersRef.current.delete(handler)

    if (collected.length < 50) {
      setError('Calibration needs a live stream. Start mock or connect the board first.')
      return null
    }

    const mean1 = collected.reduce((a, s) => a + s.rawCh1, 0) / collected.length
    const mean2 = collected.reduce((a, s) => a + s.rawCh2, 0) / collected.length
    const next = {
      ch1Offset: mean1 - 2048,
      ch2Offset: mean2 - 2048,
      ready: true,
      mean1,
      mean2,
    }
    calibrationRef.current = next
    setCalibration(next)
    return next
  }, [])

  const clearCalibration = useCallback(() => {
    const next = { ch1Offset: 0, ch2Offset: 0, ready: false }
    calibrationRef.current = next
    setCalibration(next)
  }, [])

  const subscribe = useCallback((fn) => {
    listenersRef.current.add(fn)
    return () => listenersRef.current.delete(fn)
  }, [])

  const value = useMemo(
    () => ({
      ring: ringRef.current,
      latestSample,
      serialConnected,
      mockActive,
      recording,
      error,
      setError,
      webSerialSupported: isWebSerialSupported(),
      calibration,
      connectSerial,
      disconnectSerial,
      startMock,
      stopMock,
      toggleMock,
      startRecording,
      stopRecording,
      runCalibration,
      clearCalibration,
      subscribe,
      activeSource: mockActive ? 'mock' : serialConnected ? 'serial' : null,
    }),
    [
      latestSample,
      serialConnected,
      mockActive,
      recording,
      error,
      calibration,
      connectSerial,
      disconnectSerial,
      startMock,
      stopMock,
      toggleMock,
      startRecording,
      stopRecording,
      runCalibration,
      clearCalibration,
      subscribe,
    ],
  )

  return <SerialContext.Provider value={value}>{children}</SerialContext.Provider>
}

export function useSerial() {
  const ctx = useContext(SerialContext)
  if (!ctx) throw new Error('useSerial must be used within SerialProvider')
  return ctx
}
