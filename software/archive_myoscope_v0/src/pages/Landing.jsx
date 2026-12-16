import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { RingBuffer } from '../lib/waveform/RingBuffer.js'
import EmgWaveform from '../components/waveform/EmgWaveform.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function Landing() {
  const rootRef = useRef(null)
  const demoRingRef = useRef(null)

  if (!demoRingRef.current) {
    const ring = new RingBuffer(2000)
    for (let i = 0; i < 2000; i += 1) {
      const burst = i > 800 && i < 1400
      const env = burst ? 220 : 30
      ring.push({
        timestampMs: i,
        ch1: 2048 + Math.sin(i / 7) * env + (Math.random() - 0.5) * env,
        ch2: 2048 + Math.cos(i / 9) * env * 0.8 + (Math.random() - 0.5) * env,
        gestureId: burst ? 1 : 0,
        confidence: burst ? 0.9 : 0.95,
      })
    }
    demoRingRef.current = ring
  }

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.hero-brand', {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
      })
      gsap.from('.hero-line', {
        y: 28,
        opacity: 0,
        duration: 1,
        delay: 0.15,
        stagger: 0.12,
        ease: 'power3.out',
      })
      gsap.from('.hero-cta', {
        y: 20,
        opacity: 0,
        duration: 0.9,
        delay: 0.45,
        ease: 'power2.out',
      })

      const pcbTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.section-pcb',
          start: 'top top',
          end: '+=140%',
          pin: true,
          scrub: 1,
        },
      })
      pcbTl
        .fromTo('.pcb-title', { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'none' }, 0)
        .fromTo(
          '.pcb-board',
          { opacity: 0.2, scale: 0.92, rotateX: 8 },
          { opacity: 1, scale: 1, rotateX: 0, ease: 'none' },
          0.05,
        )
        .fromTo(
          '.pcb-callout',
          { opacity: 0, x: 24 },
          { opacity: 1, x: 0, stagger: 0.08, ease: 'none' },
          0.25,
        )
        .to('.pcb-board', { scale: 1.04, ease: 'none' }, 0.7)

      gsap.utils.toArray('.chain-step').forEach((el) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
        })
      })

      gsap.from('.wave-section-inner', {
        scrollTrigger: {
          trigger: '.section-wave',
          start: 'top 70%',
        },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      })
    }, root)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <div ref={rootRef} className="overflow-x-hidden bg-canvas text-fg">
      <section className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-20 pt-28 md:px-10 md:pb-28">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 70% 40%, var(--myo-glow), transparent 60%), radial-gradient(ellipse 50% 40% at 15% 75%, color-mix(in srgb, var(--myo-channel-2) 10%, transparent), transparent), var(--myo-canvas)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-[12%] mx-auto h-[55vh] max-w-5xl opacity-40"
          aria-hidden
        >
          <BoardSilhouette className="h-full w-full" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <p className="hero-brand font-display text-5xl font-extrabold tracking-tight text-fg sm:text-7xl md:text-8xl">
            Myo<span className="text-accent">Scope</span>
          </p>
          <h1 className="hero-line mt-6 max-w-2xl font-display text-2xl font-semibold leading-snug text-subtle sm:text-3xl md:text-4xl">
            See the muscle signal behind every gesture.
          </h1>
          <p className="hero-line mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            A companion for open EMG gesture acquisition — live dual-channel waveforms,
            on-device classification, and a research-grade session library.
          </p>
          <div className="hero-cta mt-10 flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="rounded-lg bg-accent px-6 py-3 font-display text-sm font-semibold text-on-accent transition hover:brightness-110"
            >
              Open live dashboard
            </Link>
            <a
              href="#signal"
              className="rounded-lg border border-border bg-surface px-6 py-3 font-display text-sm font-semibold text-fg transition hover:border-accent/40"
            >
              Explore the signal chain
            </a>
          </div>
        </div>
      </section>

      <section className="section-pcb relative h-screen bg-canvas">
        <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-10 px-5 md:flex-row md:items-center md:px-10">
          <div className="md:w-2/5">
            <p className="pcb-title font-mono text-xs uppercase tracking-[0.25em] text-accent">Hardware</p>
            <h2 className="pcb-title mt-3 font-display text-4xl font-bold tracking-tight text-fg md:text-5xl">
              Built for the signal, not the spectacle.
            </h2>
            <p className="pcb-title mt-4 max-w-md text-muted">
              Dual AD8226 instrumentation amps, bandpass filtering, and an STM32F401 that
              streams classified samples over USB serial — open hardware for open prosthetics research.
            </p>
            <ul className="mt-8 space-y-3">
              {[
                '12-bit ADC · 0–4095 counts',
                '1000 Hz nominal dual-channel stream',
                'CSV over Web Serial at 115200 baud',
              ].map((t) => (
                <li key={t} className="pcb-callout font-mono text-sm text-subtle">
                  <span className="mr-2 text-accent">▸</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="pcb-board relative md:w-3/5" style={{ perspective: 1000 }}>
            <BoardDetail />
          </div>
        </div>
      </section>

      <section id="signal" className="relative px-5 py-32 md:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Signal chain</p>
          <h2 className="mt-3 max-w-xl font-display text-4xl font-bold tracking-tight text-fg md:text-5xl">
            From skin to classification.
          </h2>
          <div className="mt-16 grid gap-6 md:grid-cols-4">
            {[
              { step: '01', title: 'Electrodes', body: 'Differential surface EMG picks up microvolt muscle potentials.' },
              { step: '02', title: 'In-amp', body: 'AD8226 rejects common-mode noise and sets front-end gain.' },
              { step: '03', title: 'Bandpass', body: 'Typically ~20–450 Hz — keep the EMG band, drop drift and RF.' },
              { step: '04', title: 'Classify', body: 'STM32 features + model → gesture_id and confidence on every line.' },
            ].map((s) => (
              <div key={s.step} className="chain-step card p-5">
                <p className="font-mono text-xs text-accent">{s.step}</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-fg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wave border-t border-border px-5 py-32 md:px-10">
        <div className="wave-section-inner mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Waveform</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-fg md:text-5xl">
            Dual-channel, real time.
          </h2>
          <p className="mt-4 max-w-lg text-muted">
            MyoScope renders at 60 fps from a ring buffer — Canvas, not chart widgets —
            so a 1000 Hz stream stays fluid.
          </p>
          <div className="mt-10">
            <EmgWaveform ring={demoRingRef.current} height={320} />
          </div>
          <div className="mt-10">
            <Link
              to="/dashboard"
              className="inline-flex rounded-lg bg-accent px-6 py-3 font-display text-sm font-semibold text-on-accent transition hover:brightness-110"
            >
              Try it with mock data
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-12 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-sm text-muted">
            MyoScope · companion to the open EMG gesture board
          </p>
          <p className="font-mono text-xs text-muted/80">CSV · 115200 · 12-bit · 1 kHz</p>
        </div>
      </footer>
    </div>
  )
}

function BoardSilhouette({ className }) {
  return (
    <svg viewBox="0 0 800 480" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="80" y="60" width="640" height="360" rx="8" stroke="var(--myo-accent)" strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="120" y="100" width="120" height="80" rx="4" stroke="var(--myo-channel-2)" strokeOpacity="0.45" strokeWidth="1" />
      <rect x="280" y="110" width="200" height="60" rx="3" stroke="var(--myo-accent)" strokeOpacity="0.25" strokeWidth="1" />
      <rect x="520" y="100" width="140" height="100" rx="4" stroke="var(--myo-fg)" strokeOpacity="0.2" strokeWidth="1" />
      <circle cx="180" cy="280" r="28" stroke="var(--myo-accent)" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="280" cy="280" r="28" stroke="var(--myo-channel-2)" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M180 308 V340 H400 V200" stroke="var(--myo-muted)" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M280 308 V360 H520 V200" stroke="var(--myo-muted)" strokeOpacity="0.35" strokeWidth="1" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={140 + i * 28} y="380" width="14" height="22" rx="1" fill="var(--myo-accent)" fillOpacity="0.15" />
      ))}
    </svg>
  )
}

function BoardDetail() {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(color-mix(in srgb, var(--myo-accent) 12%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--myo-accent) 12%, transparent) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full p-6" fill="none">
        <rect x="20" y="20" width="600" height="360" rx="6" stroke="var(--myo-accent)" strokeOpacity="0.55" />
        <text x="40" y="56" fill="var(--myo-accent)" fontFamily="IBM Plex Mono" fontSize="12">
          EMG GESTURE BOARD
        </text>
        <rect x="40" y="80" width="100" height="70" rx="3" stroke="var(--myo-channel-2)" strokeOpacity="0.7" />
        <text x="52" y="120" fill="var(--myo-muted)" fontFamily="IBM Plex Mono" fontSize="10">
          STM32
        </text>
        <rect x="160" y="90" width="80" height="50" rx="2" stroke="var(--myo-accent)" strokeOpacity="0.5" />
        <text x="172" y="120" fill="var(--myo-muted)" fontFamily="IBM Plex Mono" fontSize="9">
          AD8226
        </text>
        <rect x="260" y="90" width="80" height="50" rx="2" stroke="var(--myo-accent)" strokeOpacity="0.5" />
        <text x="272" y="120" fill="var(--myo-muted)" fontFamily="IBM Plex Mono" fontSize="9">
          AD8226
        </text>
        <rect x="400" y="80" width="180" height="120" rx="3" stroke="var(--myo-fg)" strokeOpacity="0.25" />
        <text x="420" y="140" fill="var(--myo-muted)" fontFamily="IBM Plex Mono" fontSize="10">
          ST7789 TFT
        </text>
        <circle cx="100" cy="260" r="36" stroke="var(--myo-accent)" strokeOpacity="0.65" />
        <circle cx="220" cy="260" r="36" stroke="var(--myo-channel-2)" strokeOpacity="0.65" />
        <text x="78" y="264" fill="var(--myo-subtle)" fontFamily="IBM Plex Mono" fontSize="9">
          CH1
        </text>
        <text x="198" y="264" fill="var(--myo-subtle)" fontFamily="IBM Plex Mono" fontSize="9">
          CH2
        </text>
        <path d="M100 296 V340 H320 V160" stroke="var(--myo-muted)" strokeOpacity="0.45" />
        <path d="M220 296 V350 H480 V200" stroke="var(--myo-muted)" strokeOpacity="0.35" />
      </svg>
    </div>
  )
}
