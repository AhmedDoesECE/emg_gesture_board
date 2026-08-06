# MyoScope

Companion web app for the open EMG gesture-acquisition board — live dual-channel waveforms, gesture classification, session library, and analytics.

**Stack:** Vite · React (JSX) · Tailwind CSS · GSAP · React Router · Supabase · Web Serial · Canvas waveforms

## Quick start

```bash
npm install
cp .env.example .env.local   # optional until you wire Supabase
npm run dev
```

Open the app, go to **Live**, and click **Start mock stream** to exercise the full dashboard without hardware.

## Firmware serial contract

```
timestamp_ms,ch1,ch2,gesture_id,confidence
```

115200 baud · ADC 0–4095 · 1000 Hz · gestures: rest, fist, open_hand, wrist_flexion, pinch

## Docs

See [DOCS.md](./DOCS.md) for prerequisites, architecture, design philosophy, and a rebuild checklist.

## Supabase

Run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) in your project SQL editor, then set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
