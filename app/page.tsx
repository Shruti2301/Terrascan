"use client";
import { useRef, useState, useCallback } from "react";

type Chemical = {
  name: string;
  risk: "high" | "moderate" | "safe";
  severity: number; // 1-5
  reason: string;
  common_uses: string;
};
type Alternative = {
  name: string;
  brand: string;
  why_better: string;
  price_range: "$" | "$$" | "$$$";
  key_benefits: string[];
  search_query: string;
};
type ScanResult = {
  product_name: string | null;
  brand: string;
  category: string;
  safety_summary: string;
  overall_safety_score: number;
  ewg_grade: string;
  eco_score: number;
  certifications: string[];
  chemicals: Chemical[];
  alternatives: Alternative[];
  product_page_url: string | null;
};

const riskColor = {
  high: "bg-rose-100 text-rose-800 ring-1 ring-rose-200/70",
  moderate: "bg-amber-100 text-amber-800 ring-1 ring-amber-200/70",
  safe: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/70",
};
const riskBar = {
  high: "bg-rose-400",
  moderate: "bg-amber-400",
  safe: "bg-emerald-400",
};

// Resize a captured frame to MAX_W on the long edge before encoding.
const MAX_W = 896;
function downscale(video: HTMLVideoElement, canvas: HTMLCanvasElement): string {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const scale = Math.min(1, MAX_W / Math.max(vw, vh));
  canvas.width = Math.round(vw * scale);
  canvas.height = Math.round(vh * scale);
  canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78).split(",")[1];
}

function scoreColor(n: number) {
  if (n >= 75) return "text-emerald-700";
  if (n >= 50) return "text-amber-700";
  return "text-rose-700";
}
function scoreRing(n: number) {
  if (n >= 75) return "from-emerald-200 to-emerald-100";
  if (n >= 50) return "from-amber-200 to-amber-100";
  return "from-rose-200 to-rose-100";
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"ingredients" | "alternatives">("ingredients");

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (err) {
          if ((err as DOMException)?.name !== "AbortError") throw err;
        }
        setStreaming(true);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not start camera");
    }
  }, []);

  const scan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setLoading(true);
    setError("");
    const imageBase64 = downscale(videoRef.current, canvasRef.current);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64 }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      // Surface the actionable side first when results land
      setTab("ingredients");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden text-stone-800">
      {/* Warm gradient backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50" />
      <div className="pointer-events-none absolute -top-32 -left-32 -z-10 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-32 -z-10 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl" />

      {/* Compact header */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 pt-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-rose-300 to-amber-300 text-white shadow-sm">
            <span className="font-serif text-lg italic">t</span>
          </div>
          <span className="font-serif text-xl tracking-wide text-stone-700">
            Terrascan
          </span>
        </div>
        <nav className="hidden gap-8 text-sm text-stone-600 md:flex">
          <a href="#scan" className="hover:text-rose-700">Scan</a>
          <a href="#how" className="hover:text-rose-700">How it works</a>
          <a href="#why" className="hover:text-rose-700">Why we care</a>
        </nav>
      </header>

      {/* Tighter hero so workspace fits a normal laptop viewport */}
      <section className="mx-auto max-w-7xl px-6 pt-8 pb-6 lg:pt-10">
        <p className="mb-2 font-serif text-xs italic tracking-wide text-rose-500">
          ✦ a little love letter to the things you bring home
        </p>
        <h1 className="font-serif text-3xl leading-[1.05] tracking-tight text-stone-800 sm:text-4xl lg:text-5xl">
          Know what&rsquo;s <em className="text-rose-600">really</em> inside the
          things you love.
        </h1>
      </section>

      {/* Workspace */}
      <section id="scan" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
          {/* Camera */}
          <div className="lg:col-span-3">
            <div className="rounded-[2rem] border border-rose-100/70 bg-white/70 p-4 shadow-xl shadow-rose-200/30 backdrop-blur-sm">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-stone-900">
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} className="hidden" />

                {streaming && (
                  <div className="pointer-events-none absolute inset-6">
                    <div className="absolute left-0 top-0 h-8 w-8 rounded-tl-lg border-l-2 border-t-2 border-rose-200/80" />
                    <div className="absolute right-0 top-0 h-8 w-8 rounded-tr-lg border-r-2 border-t-2 border-rose-200/80" />
                    <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-2 border-l-2 border-rose-200/80" />
                    <div className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-2 border-r-2 border-rose-200/80" />
                  </div>
                )}

                {!streaming && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-rose-900/40 via-stone-900/50 to-amber-900/40">
                    <p className="font-serif text-xl italic text-rose-50/90">
                      ready when you are
                    </p>
                    <button
                      onClick={startCamera}
                      className="rounded-full bg-white px-7 py-3 text-sm font-medium text-stone-800 shadow-lg shadow-rose-900/20 transition hover:bg-rose-50"
                    >
                      Enable camera
                    </button>
                  </div>
                )}

                {streaming && (
                  <div className="absolute inset-x-0 bottom-5 flex justify-center">
                    <button
                      onClick={scan}
                      disabled={loading}
                      className="flex items-center gap-2 rounded-full bg-gradient-to-br from-rose-500 to-orange-400 px-8 py-3.5 text-sm font-medium text-white shadow-lg shadow-rose-900/30 transition hover:from-rose-600 hover:to-orange-500 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                          Looking closely...
                        </>
                      ) : (
                        <>Scan this product ✦</>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <p className="mt-3 rounded-2xl bg-rose-100/80 px-4 py-3 text-sm text-rose-800">
                  {error}
                </p>
              )}
              <p className="mt-3 px-1 text-center text-xs italic text-stone-500">
                Hold the label steady — the closer, the sweeter the read.
              </p>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            {!result && !loading && (
              <div className="flex h-full min-h-[340px] flex-col justify-center rounded-[2rem] border border-rose-100/70 bg-white/50 p-8 text-center shadow-md shadow-rose-200/20 backdrop-blur-sm">
                <p className="font-serif text-2xl italic text-stone-700">
                  Your reading will appear here
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone-500">
                  Ingredients of concern, a safety score, and gentler
                  alternatives we think you&rsquo;d love.
                </p>
                <div className="mt-6 flex justify-center gap-4 text-xs text-stone-400">
                  <span>✦ ingredients</span>
                  <span>✦ safety score</span>
                  <span>✦ alternatives</span>
                </div>
              </div>
            )}

            {loading && !result && (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center gap-3 rounded-[2rem] border border-rose-100/70 bg-white/50 p-8 text-center shadow-md shadow-rose-200/20 backdrop-blur-sm">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-orange-400 [animation-delay:120ms]" />
                  <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-amber-400 [animation-delay:240ms]" />
                </div>
                <p className="font-serif italic text-stone-600">
                  reading the label with care...
                </p>
              </div>
            )}

            {result && result.product_name && (
              <div className="flex flex-col gap-4">
                {/* Summary card with overall safety dial */}
                <div className="rounded-[2rem] border border-rose-100/70 bg-white/85 p-5 shadow-md shadow-rose-200/20 backdrop-blur-sm">
                  <div className="flex items-start gap-4">
                    {/* Big score dial */}
                    <div
                      className={`relative grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gradient-to-br ${scoreRing(result.overall_safety_score)} ring-1 ring-white/60`}
                    >
                      <div className="grid h-16 w-16 place-items-center rounded-full bg-white/90">
                        <div
                          className={`font-serif text-2xl leading-none ${scoreColor(result.overall_safety_score)}`}
                        >
                          {result.overall_safety_score}
                        </div>
                      </div>
                      <span className="absolute -bottom-1.5 rounded-full bg-white px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-stone-500 shadow-sm ring-1 ring-stone-100">
                        safety
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-rose-400">
                        {result.category}
                      </p>
                      <h2 className="mt-0.5 truncate font-serif text-2xl leading-tight text-stone-800">
                        {result.product_name}
                      </h2>
                      <p className="text-sm italic text-stone-500">
                        {result.brand}
                      </p>
                    </div>
                  </div>

                  {result.safety_summary && (
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      {result.safety_summary}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-amber-50/80 px-2 py-2 ring-1 ring-amber-100">
                      <div className="font-serif text-lg text-amber-700">
                        {result.ewg_grade}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-amber-900/60">
                        EWG
                      </div>
                    </div>
                    <div className="rounded-2xl bg-rose-50/80 px-2 py-2 ring-1 ring-rose-100">
                      <div className="font-serif text-lg text-rose-700">
                        {result.chemicals.filter((c) => c.risk === "high").length}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-rose-900/60">
                        flags
                      </div>
                    </div>
                    <div className="rounded-2xl bg-emerald-50/80 px-2 py-2 ring-1 ring-emerald-100">
                      <div className="font-serif text-lg text-emerald-700">
                        {result.eco_score}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-emerald-900/60">
                        eco
                      </div>
                    </div>
                  </div>

                  {result.certifications?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {result.certifications.map((c, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200/70"
                        >
                          ✦ {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tabs — no scrolling needed to reach alternatives */}
                <div className="rounded-[2rem] border border-rose-100/70 bg-white/85 shadow-md shadow-rose-200/20 backdrop-blur-sm">
                  <div className="flex border-b border-rose-100/70 p-1.5">
                    <button
                      onClick={() => setTab("ingredients")}
                      className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
                        tab === "ingredients"
                          ? "bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-sm"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      Inside ({result.chemicals?.length ?? 0})
                    </button>
                    <button
                      onClick={() => setTab("alternatives")}
                      className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
                        tab === "alternatives"
                          ? "bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-sm"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      Kinder swaps ({result.alternatives?.length ?? 0})
                    </button>
                  </div>

                  <div className="max-h-[440px] overflow-y-auto p-5">
                    {tab === "ingredients" && (
                      <div className="space-y-4">
                        {result.chemicals?.map((c, i) => (
                          <div
                            key={i}
                            className="border-b border-rose-50 pb-4 last:border-0 last:pb-0"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-sm font-medium text-stone-800">
                                {c.name}
                              </p>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${riskColor[c.risk]}`}
                              >
                                {c.risk}
                              </span>
                            </div>
                            {/* Severity bar 1-5 */}
                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <span
                                  key={n}
                                  className={`h-1.5 flex-1 rounded-full ${
                                    n <= c.severity
                                      ? riskBar[c.risk]
                                      : "bg-stone-200/60"
                                  }`}
                                />
                              ))}
                              <span className="ml-2 text-[10px] tabular-nums text-stone-400">
                                {c.severity}/5
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-stone-600">
                              {c.reason}
                            </p>
                            {c.common_uses && (
                              <p className="mt-1 text-[11px] italic text-stone-400">
                                typically used for: {c.common_uses}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {tab === "alternatives" && (
                      <div className="space-y-4">
                        {result.alternatives?.map((a, i) => (
                          <div
                            key={i}
                            className="border-b border-rose-50 pb-4 last:border-0 last:pb-0"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-stone-800">
                                  {a.name}
                                </p>
                                {a.brand && (
                                  <p className="text-[11px] italic text-stone-500">
                                    {a.brand}
                                  </p>
                                )}
                              </div>
                              <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-medium text-stone-600 ring-1 ring-stone-200/70">
                                {a.price_range}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-stone-600">
                              {a.why_better}
                            </p>
                            {a.key_benefits?.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {a.key_benefits.map((b, j) => (
                                  <span
                                    key={j}
                                    className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] text-rose-700 ring-1 ring-rose-100"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            )}
                            <a
                              href={
                                "https://www.amazon.com/s?k=" +
                                encodeURIComponent(a.search_query)
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3 inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-[11px] font-medium text-rose-700 transition hover:bg-rose-200"
                            >
                              find this ✦
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  {result.product_page_url && (
                    <a
                      href={result.product_page_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 rounded-full border border-rose-200 bg-white/70 py-2.5 text-center text-sm text-stone-700 transition hover:bg-white"
                    >
                      product page
                    </a>
                  )}
                  <button
                    onClick={() => setResult(null)}
                    className="flex-1 rounded-full bg-gradient-to-br from-rose-500 to-orange-400 py-2.5 text-sm font-medium text-white shadow-md shadow-rose-900/20 transition hover:from-rose-600 hover:to-orange-500"
                  >
                    scan another
                  </button>
                </div>
              </div>
            )}

            {result && !result.product_name && (
              <div className="rounded-[2rem] border border-rose-100/70 bg-white/70 p-8 text-center shadow-md shadow-rose-200/20 backdrop-blur-sm">
                <p className="font-serif text-xl italic text-stone-600">
                  We couldn&rsquo;t quite make it out
                </p>
                <p className="mt-2 text-sm text-stone-500">
                  Try holding the label a little closer to the light.
                </p>
                <button
                  onClick={() => setResult(null)}
                  className="mt-5 rounded-full bg-rose-100 px-5 py-2 text-sm text-rose-700 transition hover:bg-rose-200"
                >
                  try again
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Storytelling */}
      <section
        id="how"
        className="border-t border-rose-100/70 bg-white/40 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-3">
          {[
            {
              title: "Look",
              body: "Aim your camera at the label. Skincare, food, cleaners, supplements — anything with ingredients to read.",
            },
            {
              title: "Listen",
              body: "We identify the product, study what's inside, and pull together a soft, honest reading in seconds.",
            },
            {
              title: "Love",
              body: "If something feels off, we'll suggest kinder alternatives we think you'd love just as much — maybe more.",
            },
          ].map((step, i) => (
            <div key={i}>
              <p className="font-serif text-sm italic text-rose-500">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-serif text-3xl text-stone-800">
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-stone-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="why" className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-serif text-sm italic text-rose-500">why we made this</p>
        <p className="mt-4 font-serif text-3xl leading-snug text-stone-700 sm:text-4xl">
          &ldquo;The things we keep close to our skin and our suppers deserve a
          second look — written like a friend who actually reads the back of the
          box.&rdquo;
        </p>
      </section>

      <footer className="border-t border-rose-100/70 bg-white/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-stone-500 sm:flex-row">
          <span className="font-serif italic">terrascan ✦ made with care</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </main>
  );
}
