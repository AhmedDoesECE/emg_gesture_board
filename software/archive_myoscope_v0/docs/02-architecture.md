# Architecture

> See also [DOCS.md § How this app is built](../DOCS.md#3-how-this-app-is-built).

## Data flow

```
MockGenerator ─┐
               ├──► parseSampleLine ──► RingBuffer ──► EmgCanvasPlotter (rAF)
Web Serial   ─┘         │
                        ├──► latest gesture UI
                        └──► recording[] ──(stop)──► Supabase Storage + tables
```

## Why Vite

Client-only SPA (Web Serial + Canvas). No need for Next.js SSR. Vite’s React template stays small and learnable.

## Why this schema

1000 Hz × dual channel cannot be one Postgres row per sample from the browser. We store:

- Session metadata in `sessions`
- Sparse gesture timeline in `session_gesture_events`
- Aggregates in `session_metrics`
- Raw waveform bytes in Storage (`session-waveforms`)

## Key files

| File | Role |
|------|------|
| `src/context/SerialContext.jsx` | Owns stream + ring + record |
| `src/lib/serial/parser.js` | CSV contract |
| `src/lib/serial/connection.js` | Web Serial |
| `src/lib/serial/mockGenerator.js` | 1000 Hz fake source |
| `src/lib/waveform/*` | Ring buffer + Canvas |
| `src/lib/sessions.js` | Encode/upload/replay |
| `supabase/migrations/001_initial_schema.sql` | DB + RLS |
