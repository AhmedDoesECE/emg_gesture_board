# Design philosophy

> Full narrative: [DOCS.md § Design](../DOCS.md#4-design-philosophy--inspiration).

## Tokens (light / dark)

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| Canvas | `#FFF5F8` | `#140C10` | Page background |
| Surface | `#FFFFFF` | `#201419` | Cards / sidebar |
| Text | `#2D1E24` | `#FFE6EF` | Primary copy |
| Accent | `#E60067` | `#FF3399` | CTAs, Ch1 |
| Border | `#F2D6E1` | `#3D242F` | Dividers |
| Channel 2 | `#9B5DE5` | `#C77DFF` | Second waveform |

Theme toggles via `ThemeProvider` (`dark` class on `<html>`). App pages use a **sidebar dashboard** layout; the landing page keeps a slim marketing header.

## Rules we followed

- Brand **MyoScope** is hero-level on the landing first viewport
- One headline, one supporting sentence, one CTA group in the hero
- No cards in the hero; no floating badges on media
- Scroll-pinned PCB section; staggered signal-chain steps
- `prefers-reduced-motion` disables GSAP scroll timelines

## Inspiration

Apple product pages (typography + scroll story), Linear marketing (dark technical calm), awwwards-level lab/instrumentation sites (editorial craft for hardware).
