<div align="center">

# ✦ Terrascan ✦

***a little love letter to the things you bring home***

</div>

<br/>

> Point your camera at a serum, a snack, a cleaner — anything with a label.
> Terrascan quietly reads what's inside, gives it an honest little reading,
> and whispers gentler swaps you might love just as much.

Built with care using **Next.js 16**, **React 19**, and **Claude Sonnet 4.5** — a vision-capable language model that reads labels the way a thoughtful friend would.

<br/>

---

## ❀ What it does, softly

There is a quiet kind of curiosity in turning a bottle around to read the back. Terrascan is built around that small ritual.

- **A live camera viewfinder** — your device camera, framed in a soft rose viewport, ready when you are.
- **A thoughtful reading** — a multimodal AI identifies the product, studies what's inside, and pulls together a warm one-sentence summary.
- **An honest score** — an overall safety score (0–100), an EWG-style letter grade, an eco score, and any certifications it can see on the label.
- **Ingredients, with feeling** — each notable chemical comes with a risk class, a 1–5 severity bar, a short reason it's flagged, and a little note on what it's typically used for.
- **Kinder alternatives** — two to four realistically purchasable swaps, each with a brand, price tier, the benefits we think you'd love, and a one-tap search to find it.
- **No scrolling for love** — a tabbed panel lets you flip between *ingredients* and *kinder swaps* in a heartbeat.
- **A warm romantic aesthetic** — Playfair Display serif, rose and peach and amber, soft glass cards over a sunset gradient.

<br/>

---

## ❀ The materials it's made of

|  |  |
|---|---|
| ✦ Framework | Next.js 16 *(App Router, Turbopack by default)* |
| ✦ UI | React 19 *(a single, gentle Client Component)* |
| ✦ Language | TypeScript 5 |
| ✦ Styling | Tailwind CSS v4 *(CSS-native `@theme`)* |
| ✦ Typography | *Playfair Display* + Geist *(via `next/font/google`)* |
| ✦ Intelligence | Claude Sonnet 4.5, a vision-capable LLM |
| ✦ Capture | `MediaDevices.getUserMedia` + `HTMLCanvasElement` |

<br/>

---

## ❀ How to bring it home

### 1. Take a copy
```bash
git clone https://github.com/Shruti2301/Terrascan.git
cd Terrascan
```

### 2. Gather what it needs
```bash
npm install
```

### 3. Whisper your secret
Create a small file called `.env.local` in the project root and place your key inside:

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

*(You can get one at [console.anthropic.com](https://console.anthropic.com). This file is gitignored — it stays at home with you, never travels to GitHub.)*

### 4. Let it begin
```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000), enable your camera, and try it on something on your desk — a moisturiser, a tea box, a candle. *Anything with a story on the back.*

> ✦ The browser camera API only opens its eyes on `http://localhost` or a real `https://` origin. Plain `http://` on a remote host will keep the curtain drawn.

<br/>

---

## ❀ How the love travels

A little diagram of where your scan goes, and what happens along the way.

```
   you ✦                                          
     │
     ▼
  browser ────── capture a single frame
     │           gently downscale (896 px)
     │           encode as JPEG (quality 0.78)
     │           wrap in base64
     │
     │  POST /api/scan
     ▼
  next.js server ── reads your key from .env.local
     │              packages image + prompt
     │
     │  messages.create
     ▼
  claude sonnet 4.5 ── vision encoder turns pixels into tokens
                       prompt is tokenised alongside
                       the model attends across both
                       and writes back a small JSON poem
     │
     │  text response
     ▼
  next.js server ── trims any stray markdown
                    parses the JSON, holds it carefully
     │
     │  200 ScanResult
     ▼
  browser ── React rerenders the soft results panel
     │
     ▼
   you ✦  ← *now you know*
```

The server in the middle is a small *backend-for-frontend*: its only job is to keep your API key off the page and to gently check the model's response before passing it on.

For a deeper reading — the architecture, the data flow, every design choice explained at MSCS depth — see [**`Terrascan_Technical_Documentation.pdf`**](./Terrascan_Technical_Documentation.pdf).

<br/>

---

## ❀ What lives where

```
terrascan/
│
├── app/
│   ├── api/
│   │   └── scan/
│   │       └── route.ts        ✦ the server, where the love letter is posted
│   ├── layout.tsx              ✦ the frame around it all, fonts and warmth
│   ├── page.tsx                ✦ the page you see — camera, results, romance
│   └── globals.css             ✦ the palette: rose, peach, amber, cream
│
├── public/                     ✦ static keepsakes
├── AGENTS.md                   ✦ notes for the AI coding agents who help build this
├── Terrascan_Technical_Documentation.pdf
├── next.config.ts
├── tsconfig.json
└── package.json
```

<br/>

---

## ❀ Making it your own

The schema the model returns is written entirely in the prompt inside [`app/api/scan/route.ts`](./app/api/scan/route.ts). If you'd like Terrascan to track new things — *is it vegan? cruelty-free? palm-oil-free? does it list any allergens?* — add those fields to the JSON shape in the prompt, then mirror them in the `ScanResult` type at the top of [`app/page.tsx`](./app/page.tsx).

To choose a different model, simply change the `model` field inside `messages.create`:

| If you want… | Try… |
|---|---|
| ✦ Faster reads | `claude-haiku-4-5` |
| ✦ Deeper reasoning | `claude-opus-4-5` |
| ✦ The current balance | `claude-sonnet-4-5` *(the warm middle ground)* |

<br/>

---

## ❀ Little details we worried over

- Each frame is **downscaled to 896 px on its long edge** and re-encoded at **JPEG quality 0.78** before it leaves your device. On a 1080p webcam this makes the payload roughly **5–15× smaller** — kinder to your network, kinder to your wait.
- The results panel only mounts the active tab. The other list sleeps until you ask for it.
- Fonts are self-hosted at build time through `next/font/google` — no runtime trip to Google's servers, no flash of unstyled text.
- Next.js 16 runs **Turbopack** by default, so every edit you make appears in sub-second time.

<br/>

---

## ❀ Things still on our wishlist

A few quiet limitations, in case you'd like to help them grow up:

- A **single frame** is captured per scan. A short burst with a sharpness check would help in difficult lighting.
- **No streaming** yet. The Messages API supports it — scores could appear as soon as the model thinks them.
- **No persistence**. Past scans aren't remembered. A small history could turn this into a soft shopping diary.
- **No formal schema validator**. A Zod schema at the parse boundary would catch any oddly-shaped response before render time.
- A production deployment should add request-size caps, rate limiting, and input validation on the route handler.

<br/>

---

## ❀ With love from
<br/>

<div align="center">

*made slowly by Shruti Mandaokar , with care.* ✦

</div>
