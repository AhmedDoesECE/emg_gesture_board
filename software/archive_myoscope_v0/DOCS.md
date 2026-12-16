# MyoScope — Documentation

A teaching guide for rebuilding this companion app. Read top to bottom: each section assumes only what earlier sections taught.

---

## Table of contents

1. [What is MyoScope?](#1-what-is-myoscope)
2. [Prerequisites](#2-prerequisites)
3. [How this app is built](#3-how-this-app-is-built)
4. [Design philosophy & inspiration](#4-design-philosophy--inspiration)
5. [Serial contract (firmware integration)](#5-serial-contract-firmware-integration)
6. [Local setup](#6-local-setup)
7. [Supabase schema & storage](#7-supabase-schema--storage)
8. [Rebuild checklist](#8-rebuild-checklist)

---

## 1. What is MyoScope?

MyoScope is a **browser app** that talks to a custom EMG (electromyography) gesture board. EMG measures the tiny electrical signals your muscles produce. The board amplifies those signals, digitizes them, and classifies hand gestures. MyoScope:

- Plots **two channels** of live EMG as smooth waveforms
- Shows the **current gesture** and **confidence**
- Lets you **calibrate** a resting baseline per user
- **Records sessions** and stores them in Supabase for replay and analytics
- Includes a **mock data generator** so you can develop the UI before firmware exists

No native installers: Chrome/Edge on desktop can open a USB serial port directly via the **Web Serial API**.

---

## 2. Prerequisites

Learn these in order. Each paragraph explains *what it is* and *why MyoScope needs it*.

### 2.1 JavaScript fundamentals

JavaScript is the language of the browser. You need comfort with variables, functions, arrays/objects, `async`/`await`, modules (`import`/`export`), and classes. MyoScope’s parsers, ring buffer, and serial connection are plain JS modules — not React yet. If callbacks and Promises feel foggy, pause here first.

### 2.2 HTML & the DOM (light)

You should know what elements, attributes, and the canvas element are. We draw waveforms on `<canvas>` by talking to the 2D drawing context — React mounts the element; our plotter class paints pixels.

### 2.3 React basics (JSX, not TypeScript)

React lets you build UIs from components. JSX looks like HTML inside JavaScript. MyoScope uses **plain `.jsx` files** (no TypeScript). You need: components, props, `useState`, `useEffect`, `useRef`, and context (`createContext` / `useContext`). Context is how we share the live serial stream across the dashboard without prop-drilling.

### 2.4 Vite

Vite is a **dev server and bundler**. It starts instantly, reloads on save, and packages the app for production. We chose Vite over older Webpack setups because the React template is minimal and ESM-native — ideal for a portfolio app that should stay easy to learn.

### 2.5 Tailwind CSS

Tailwind is a **utility-first CSS** toolkit: you style with classes like `text-accent` and `px-5` instead of writing separate CSS files for every component. MyoScope defines a small design token set (`ink`, `accent`, fonts) in `src/index.css` via Tailwind v4’s `@theme`.

### 2.6 React Router

React Router maps **URLs to pages** (`/`, `/dashboard`, `/sessions`, …). Without it, a multi-page feel would require manual state. We nest pages under a shared `Shell` layout (nav + background).

### 2.7 GSAP + ScrollTrigger

GSAP is an **animation library**. ScrollTrigger ties animations to scroll position — pinning sections, scrubbing timelines as you scroll. The landing page uses this for cinematic PCB and signal-chain reveals. Conceptually: *timeline of motion* + *scroll as the playhead*.

### 2.8 Supabase (Auth, Postgres, Storage)

Supabase is a **backend-as-a-service**: hosted Postgres database, email/password auth, and file storage, with row-level security (RLS). MyoScope never runs its own server for session data. The browser talks to Supabase with the **anon/publishable** key; RLS ensures users only see their rows.

### 2.9 Web Serial API

Web Serial lets a web page open a **USB serial port** (with user permission). The EMG board streams CSV lines over UART. We read bytes, split into lines, parse samples. Supported mainly on **desktop Chromium** (Chrome/Edge) — not Safari/Firefox/mobile in general.

### 2.10 Canvas 2D (for real-time plots)

At 1000 samples/second, updating React state per sample would jank. Instead we push into a **ring buffer** and redraw the canvas ~60 times per second with `requestAnimationFrame`. Recharts is used later for slow Analytics charts only.

### 2.11 Basic DSP / instrumentation vocabulary (helpful)

Know roughly: ADC counts, sample rate (Hz), RMS, mid-rail bias (~2048 on a 12-bit unipolar ADC representing AC-coupled EMG). You don’t need to design filters to work on this app — but those words appear in the UI and schema.

---

## 3. How this app is built

### 3.1 Why Vite

Vite gives native ES modules in development and a Rollup-based production build. For a React + Tailwind app with no SSR requirement, it is the shortest path from `npm create` to a polished SPA. Next.js would add server complexity we do not need — Web Serial and Canvas are purely client-side.

### 3.2 High-level architecture

```
Browser
  ├── Landing (GSAP scroll stories)
  ├── Dashboard
  │     ├── MockGenerator  ──┐
  │     └── Web Serial     ──┼──► parser ──► RingBuffer ──► Canvas plotter (rAF)
  │                          └──► gesture UI + recording buffer
  ├── Sessions / Analytics / Auth ──► Supabase (Postgres + Storage)
```

Two sample **sources** (mock and serial) share one **parser shape**. Only one source is active at a time. Recording stores **raw** samples; the plot may apply calibration offsets for display.

### 3.3 Web Serial connection flow (step by step)

1. User clicks **Connect board** (must be a real click — browsers require a user gesture for `requestPort()`).
2. `navigator.serial.requestPort()` opens the browser’s port picker.
3. `port.open({ baudRate: 115200 })` matches firmware UART settings.
4. `port.readable` is a byte stream. We pipe it through `TextDecoderStream` to get text.
5. A **line splitter** accumulates chunks until `\n`, because USB reads are not “one CSV line per read.”
6. Each complete line is passed to `parseSampleLine` → `{ timestampMs, ch1, ch2, gestureId, confidence }`.
7. Samples go to the ring buffer, the latest-gesture UI, and (if recording) an array.
8. Disconnect cancels the reader and closes the port.

Code lives in `src/lib/serial/connection.js` and `src/lib/serial/parser.js`.

### 3.4 Mock generator

Firmware may not exist yet. `MockGenerator` (`src/lib/serial/mockGenerator.js`) emits the **same sample objects** at ~1000 Hz by batching (~60 timer ticks × ~16–17 samples). It occasionally “bursts” into non-rest gestures so the classification UI and waveforms look alive. Toggle it from the dashboard independently of hardware.

### 3.5 Real-time rendering pipeline

1. **Ingest** at up to 1000 Hz into `RingBuffer` (fixed capacity, e.g. 3000 samples ≈ 3 s).
2. **Never** call `setState` per sample for the waveform (we do update `latestSample` for the numeric readout/gesture badge — that is ~UI rate via React batching, acceptable).
3. `EmgCanvasPlotter` runs `requestAnimationFrame`, copies the ring in chronological order, maps ADC 0–4095 to pixels, strokes two paths (teal / blue).
4. React component `EmgWaveform` only mounts the canvas and starts/stops the plotter.

Why not Recharts for live data? Recharts builds SVG/React elements per update. At kilohertz ingest, reconciliation cannot stay at 60 fps. Recharts **is** used on Analytics where data is a few dozen session points.

### 3.6 Why this Supabase schema shape

Storing one Postgres row per sample at 1000 Hz is ~60 000 rows/minute and painful to insert from the browser. Instead:

| Table / bucket | Role |
|----------------|------|
| `gestures` | Reference taxonomy (ids 0–4) |
| `sessions` | One row per recording (duration, source, path) |
| `session_gesture_events` | Sparse timeline (on change + ~100 ms heartbeat) |
| `session_metrics` | Precomputed RMS/quality/gesture counts for charts |
| Storage `session-waveforms` | Compact binary Int16 ch1/ch2 interleaved |

Upload happens when the user stops recording (`src/lib/sessions.js`).

### 3.7 Auth & RLS

Supabase Auth owns `auth.users`. Our tables reference `user_id`. RLS policies require `auth.uid() = user_id` for session data. Storage paths are `{user_id}/{session_id}.bin` so policies can match the first folder name. The frontend only uses the anon key — **never** the service role key in the browser.

### 3.8 Project map (where to look)

| Path | Purpose |
|------|---------|
| `src/pages/Landing.jsx` | Marketing / scroll storytelling |
| `src/pages/Dashboard.jsx` | Live stream, calibrate, record |
| `src/context/SerialContext.jsx` | Shared serial/mock/ring/recording |
| `src/lib/waveform/*` | Ring buffer + Canvas plotter |
| `src/lib/serial/*` | Parser, Web Serial, mock |
| `supabase/migrations/001_initial_schema.sql` | Schema + RLS + storage policies |

---

## 4. Design philosophy & inspiration

### 4.1 Direction

MyoScope is a **biomedical instrumentation** tool. The UI should feel like precision equipment and a premium product page — not a generic SaaS dashboard or a README with CSS.

### 4.2 Principles we followed

- **Whitespace & hierarchy.** Large type, few elements per viewport. One job per section on the landing page.
- **Brand first.** “MyoScope” is the hero signal; the headline supports it, never overpowers it.
- **Single accent.** Electric teal `#2EE6A6` on deep charcoal. Second channel uses a cooler blue `#4DB8FF` only for data.
- **Typography.** Syne (display) + IBM Plex Mono (data/labels). Avoid default Inter/system stacks.
- **Atmosphere, not flat fill.** Radial glows and soft gradients in the background; PCB silhouettes as visual anchors.
- **Motion with intent.** GSAP power2/power3 easings, pinned scrub sections, staggered reveals. We respect `prefers-reduced-motion` by skipping scroll timelines when requested.
- **No hero clutter.** No floating badges, stat strips, or card grids in the first viewport.

### 4.3 References (and why)

- **Apple product pages** — scroll-driven storytelling, typography scale, restraint. EMG hardware deserves the same cinematic explanation of a signal chain.
- **Linear’s marketing site** — dark, technical, confident; proves dark UI can feel calm rather than “gamer RGB.”
- **Awwwards-level instrumentation / lab sites** — editorial spacing and deliberate section transitions; we aim for that craft in the landing experience.

Analytics and session list pages are quieter: still on-token, but denser because they are **tools**, not the brand story.

---

## 5. Serial contract (firmware integration)

Firmware and MyoScope must agree on this forever (or version it carefully):

```
timestamp_ms,ch1,ch2,gesture_id,confidence
```

Example:

```
1234,2048,1980,2,0.91
```

| Field | Meaning |
|-------|---------|
| `timestamp_ms` | Board time in milliseconds |
| `ch1`, `ch2` | 12-bit ADC counts **0–4095** |
| `gesture_id` | Integer taxonomy below |
| `confidence` | 0.0–1.0 |

**UART:** 115200 baud, newline-terminated lines.  
**Sample rate:** 1000 Hz nominal.

### Gesture taxonomy

| id | name |
|----|------|
| 0 | rest |
| 1 | fist |
| 2 | open_hand |
| 3 | wrist_flexion |
| 4 | pinch |

Until firmware ships, use **Start mock stream** on the dashboard — it emits this exact contract.

---

## 6. Local setup

```bash
cd software/myoscope
npm install
cp .env.example .env.local
# edit .env.local with Supabase URL + anon key (optional for mock-only demo)
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Enable Email auth.
3. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor (or via Supabase CLI).
4. Confirm storage bucket `session-waveforms` exists (migration creates it).

Without env vars, the app still runs: mock stream, landing, dashboard UI — save/analytics show guidance instead of failing silently.

---

## 7. Supabase schema & storage

See the migration file for full SQL. Conceptually:

- **Raw waveforms** → Storage binary (`MYO1` magic header + Int16 pairs)
- **Gesture timeline** → `session_gesture_events`
- **Charts** → `session_metrics` (no need to download blobs to plot averages)

Binary encode/decode: `src/lib/sessions.js`.

---

## 8. Rebuild checklist

If you are learning by rebuilding from scratch:

1. [ ] `npm create vite@latest` → React + JS template
2. [ ] Add Tailwind v4 (`@tailwindcss/vite`), React Router, GSAP, supabase-js, recharts
3. [ ] Define CSS tokens (ink / accent / fonts)
4. [ ] Implement CSV parser + line splitter + unit-test mentally with the example line
5. [ ] MockGenerator at 1000 Hz batching
6. [ ] Web Serial connection class
7. [ ] RingBuffer + Canvas plotter + `EmgWaveform`
8. [ ] `SerialContext` wiring mock/serial/record/calibrate
9. [ ] Landing with GSAP ScrollTrigger (and reduced-motion escape hatch)
10. [ ] Dashboard UI
11. [ ] Supabase migration + `saveSession` / replay
12. [ ] Sessions, Analytics, Auth pages + RLS verification

---

## Glossary

- **EMG** — Electromyography: recording muscle electrical activity.
- **ADC** — Analog-to-digital converter; here 12-bit (4096 levels).
- **Ring buffer** — Fixed-size array that overwrites old data as new data arrives.
- **RLS** — Row Level Security: Postgres policies that filter rows per user.
- **rAF** — `requestAnimationFrame`, browser hook for smooth visual updates.
