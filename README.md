# Terrascan

> *A little love letter to the things you bring home.*

Point your camera at any product — a serum, a snack, a cleaner — and Terrascan tells you what's hiding on the label, gives it an honest safety score, and suggests gentler alternatives you'd love just as much.

Built with Next.js 16, React 19, and Claude Sonnet 4.5 (vision).

---

## What it does

- **Live camera scan** — uses your device camera (`getUserMedia` + `<canvas>`) to capture a single frame of any product label.
- **Multimodal AI reading** — sends the frame to Claude Sonnet 4.5, a vision-capable LLM, which identifies the product and analyses what's inside.
- **Detailed safety report** — returns an overall safety score (0–100), an EWG-style letter grade, an eco score, a one-sentence summary, and any visible certifications.
- **Ingredient breakdown** — every notable chemical comes with a risk class (`high` / `moderate` / `safe`), a 1–5 severity bar, a short reason, and what it's typically used for.
- **Kinder alternatives** — 2–4 realistically purchasable swaps, each with brand, price tier, key benefits, and a one-click search link.
- **Tabbed UI** — flip between ingredients and alternatives without scrolling.
- **Warm romantic design** — Playfair Display serif, rose/peach/amber palette, soft glass panels.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack default) |
| UI | React 19 (Client Component for the scanner) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 (CSS-native `@theme` block) |
| Typography | Playfair Display + Geist (via `next/font/google`) |
| AI | Claude Sonnet 4.5 (multimodal) via `@anthropic-ai/sdk` |
| Capture | `MediaDevices.getUserMedia` + `HTMLCanvasElement` |

## Quick start

### 1. Clone
```bash
git clone https://github.com/Shruti2301/Terrascan.git
cd Terrascan
```

### 2. Install
```bash
npm install
```

### 3. Add your Anthropic API key
Create `.env.local` in the project root:
```bash
ANTHROPIC_API_KEY=sk-ant-...
```
Get a key at [console.anthropic.com](https://console.anthropic.com/). The `.env.local` file is gitignored — it won't be pushed.

### 4. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000), enable your camera, and scan something on your desk.

> **Note:** The browser camera API requires either `http://localhost` or an `https://` origin. Plain `http://` on a remote host will block camera access.

## How it works

```
Browser                       Next.js Server               Anthropic
───────                       ──────────────               ─────────
camera frame
  │
  ├─ canvas downscale (896px, JPEG 0.78)
  ├─ base64 encode
  └─ POST /api/scan ──────────►
                                route handler
                                ├─ reads ANTHROPIC_API_KEY from .env.local
                                └─ client.messages.create ──────────►
                                                                Claude Sonnet 4.5
                                                                ├─ vision encoder → image tokens
                                                                ├─ tokenize prompt
                                                                └─ autoregressive JSON generation
                                                            ◄────── text response
                                ◄── 200 ScanResult
  ◄── setResult(data) → React rerenders
```

The route handler is a thin **backend-for-frontend**: its only jobs are to keep the API key off the client and to sanity-check the model's JSON before forwarding it.

For a full MSCS-depth writeup of the architecture, data flow, and design decisions, see [`Terrascan_Technical_Documentation.pdf`](./Terrascan_Technical_Documentation.pdf).

## Project structure

```
terrascan/
├── app/
│   ├── api/
│   │   └── scan/
│   │       └── route.ts        ← POST handler, talks to Anthropic
│   ├── layout.tsx              ← root layout, loads fonts
│   ├── page.tsx                ← scanner UI (Client Component)
│   └── globals.css             ← Tailwind v4 theme tokens
├── public/                     ← static assets
├── AGENTS.md                   ← notes for AI coding agents
├── next.config.ts
├── tsconfig.json
└── package.json
```

## Customizing the analysis

The schema the model returns is defined entirely in the prompt inside `app/api/scan/route.ts`. To track new fields (e.g. `vegan`, `palm_oil_free`, allergens), edit the JSON shape inside the prompt and add the matching fields to the `ScanResult` type at the top of `app/page.tsx`.

To swap models, change the `model` field of `messages.create`. Faster: `claude-haiku-4-5`. Stronger reasoning: `claude-opus-4-5`. The current `claude-sonnet-4-5` is the sweet spot for accuracy vs. latency on dense ingredient labels.

## Performance notes

- Captured frames are downscaled to **896 px on the long edge** and re-encoded at **JPEG quality 0.78** before upload. On a 1080p webcam this shrinks the payload roughly 5–15×.
- The results panel mounts only the active tab — the inactive list is unmounted, keeping the DOM small.
- Fonts are self-hosted at build time via `next/font/google` — no runtime font CDN.
- Next.js 16 ships Turbopack by default, so `npm run dev` is sub-second on incremental edits.

## Limitations & roadmap

- Single-frame inference. A short burst with sharpness/glare selection would help in difficult lighting.
- No streaming. The Messages API supports server-sent events; streaming the JSON would let scores appear as soon as they're generated.
- No persistence. Past scans aren't stored.
- No formal schema validator. A Zod schema at the parse boundary would catch malformed responses earlier than render time.
- The route handler currently trusts the shape of the request body — a production deployment should add Zod validation, a request-size cap, and rate limiting.

## Built with

[Next.js](https://nextjs.org) · [React](https://react.dev) · [TypeScript](https://www.typescriptlang.org) · [Tailwind CSS](https://tailwindcss.com) · [Anthropic Claude](https://www.anthropic.com/claude) · [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) · [Geist](https://vercel.com/font)

---

Made with care.
