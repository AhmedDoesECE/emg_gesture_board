# Prerequisites

> Extract from [DOCS.md](../DOCS.md) — learn these in order before rebuilding MyoScope.

## Suggested learning order

1. **JavaScript fundamentals** — variables, functions, modules, async/await, classes. The parser, ring buffer, and serial connection are plain JS.
2. **HTML & the DOM (light)** — enough to understand `<canvas>` and that React mounts real DOM nodes.
3. **React (JSX)** — components, props, state, effects, refs, context. This project uses `.jsx` only (no TypeScript).
4. **Vite** — dev server + bundler that serves the React app.
5. **Tailwind CSS** — utility classes + `@theme` design tokens in `src/index.css`.
6. **React Router** — URL ↔ page mapping and nested layouts.
7. **GSAP + ScrollTrigger** — timelines and scroll-linked animation for the landing page.
8. **Supabase** — Auth, Postgres, Storage, and Row Level Security.
9. **Web Serial API** — browser USB-serial access (Chrome/Edge desktop).
10. **Canvas 2D + rAF** — why we don’t use React to paint every EMG sample.

Each topic’s “why it matters here” is expanded in the main [DOCS.md](../DOCS.md#2-prerequisites).
