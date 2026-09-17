"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, TextInput, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, loadImage } from "@/lib/utils";

type SigMode = "draw" | "type" | "upload";
type Signature = { url: string; aspect: number };
type Placement = { id: string; page: number; nx: number; ny: number; nw: number };
type Drag = {
  mode: "move" | "resize";
  id: string;
  startX: number;
  startY: number;
  orig: Placement;
} | null;

/** Minimal structural view of the pdf.js API surface this tool uses. */
interface PdfPage {
  getViewport: (p: { scale: number }) => { width: number; height: number };
  render: (p: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => {
    promise: Promise<void>;
  };
}
interface PdfDoc {
  numPages: number;
  getPage: (n: number) => Promise<PdfPage>;
}

const FONTS = [
  { label: "Signature script", css: '"Segoe Script", "Brush Script MT", "Snell Roundhand", cursive' },
  { label: "Handwriting", css: '"Lucida Handwriting", "Apple Chancery", cursive' },
  { label: "Classic italic", css: 'italic Georgia, "Times New Roman", serif' },
];

const INKS = [
  { label: "Black", value: "#0f172a" },
  { label: "Blue", value: "#1d4ed8" },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Crop a canvas down to its non-transparent pixels so the signature has no dead margin. */
function trimCanvas(src: HTMLCanvasElement, pad = 6): HTMLCanvasElement | null {
  const { width, height } = src;
  if (!width || !height) return null;
  const data = src.getContext("2d")!.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d")!.drawImage(src, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** Knock out the paper background of a photographed or scanned signature. */
function whiteToTransparent(canvas: HTMLCanvasElement, threshold = 215): void {
  const ctx = canvas.getContext("2d")!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > threshold && d[i + 1] > threshold && d[i + 2] > threshold) d[i + 3] = 0;
  }
  ctx.putImageData(img, 0, 0);
}

export default function SignPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [mode, setMode] = useState<SigMode>("draw");
  const [sig, setSig] = useState<Signature | null>(null);
  const [typed, setTyped] = useState("");
  const [font, setFont] = useState(FONTS[0].css);
  const [ink, setInk] = useState(INKS[0].value);
  const [stripWhite, setStripWhite] = useState(true);
  const [hasInk, setHasInk] = useState(false);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [disp, setDisp] = useState({ w: 0, h: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pdfRef = useRef<PdfDoc | null>(null);
  const pageCanvas = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag>(null);
  const drawing = useRef(false);
  const renderToken = useRef(0);

  const sigAspect = sig?.aspect ?? 0.3;

  const measure = useCallback(() => {
    const el = pageCanvas.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setDisp({ w: r.width, h: r.height });
  }, []);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  async function onFiles(list: File[]) {
    const f = list[0];
    if (!f) return;
    setError("");
    setPlacements([]);
    setFile(f);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      const data = new Uint8Array(await f.arrayBuffer());
      const doc = (await pdfjs.getDocument({ data }).promise) as unknown as PdfDoc;
      pdfRef.current = doc;
      setPageCount(doc.numPages);
      setPageNum(1);
    } catch {
      setError("Could not read this PDF — it may be password-protected or damaged.");
    }
  }

  // Render the current page into the preview canvas.
  useEffect(() => {
    const doc = pdfRef.current;
    const canvas = pageCanvas.current;
    if (!doc || !canvas || pageCount === 0) return;
    const token = ++renderToken.current;
    (async () => {
      const page = await doc.getPage(pageNum);
      const base = page.getViewport({ scale: 1 });
      const scale = clamp(1400 / base.width, 1, 2.5);
      const viewport = page.getViewport({ scale });
      if (token !== renderToken.current) return;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      if (token !== renderToken.current) return;
      measure();
    })().catch(() => setError("Could not render that page."));
  }, [pageNum, pageCount, measure]);

  // ─── Signature pad ────────────────────────────────────────
  function padPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = padRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (c.width / r.width),
      y: (e.clientY - r.top) * (c.height / r.height),
    };
  }

  function padDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const c = padRef.current!;
    c.setPointerCapture(e.pointerId);
    const ctx = c.getContext("2d")!;
    const p = padPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    drawing.current = true;
  }

  function padMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const ctx = padRef.current!.getContext("2d")!;
    const p = padPos(e);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    if (!hasInk) setHasInk(true);
  }

  function clearPad() {
    const c = padRef.current;
    if (!c) return;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  }

  function commitCanvas(c: HTMLCanvasElement) {
    const trimmed = trimCanvas(c);
    if (!trimmed) {
      setError("That signature came out empty — try again.");
      return;
    }
    setError("");
    setSig({ url: trimmed.toDataURL("image/png"), aspect: trimmed.height / trimmed.width });
  }

  function useTyped() {
    const text = typed.trim();
    if (!text) {
      setError("Type your name first.");
      return;
    }
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const spec = `200px ${font}`;
    ctx.font = spec;
    c.width = Math.max(240, Math.ceil(ctx.measureText(text).width) + 80);
    c.height = 320;
    // Resizing the canvas resets context state — restore it.
    ctx.font = spec;
    ctx.fillStyle = ink;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, 40, 230);
    commitCanvas(c);
  }

  async function onSigImage(list: File[]) {
    const f = list[0];
    if (!f) return;
    try {
      const img = await loadImage(f);
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d")!.drawImage(img, 0, 0);
      if (stripWhite) whiteToTransparent(c);
      commitCanvas(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load that image.");
    }
  }

  // ─── Placement ────────────────────────────────────────────
  function addPlacement() {
    if (!sig) return;
    setPlacements((list) => [
      ...list,
      {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        page: pageNum,
        nx: 0.52,
        ny: 0.74,
        nw: 0.3,
      },
    ]);
  }

  const startDrag = (dragMode: "move" | "resize", p: Placement) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = { mode: dragMode, id: p.id, startX: e.clientX, startY: e.clientY, orig: { ...p } };
  };

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = drag.current;
      if (!d || !disp.w || !disp.h) return;
      const dx = (e.clientX - d.startX) / disp.w;
      const dy = (e.clientY - d.startY) / disp.h;
      setPlacements((list) =>
        list.map((p) => {
          if (p.id !== d.id) return p;
          if (d.mode === "move") {
            const nh = (d.orig.nw * disp.w * sigAspect) / disp.h;
            return {
              ...p,
              nx: clamp(d.orig.nx + dx, 0, Math.max(0, 1 - d.orig.nw)),
              ny: clamp(d.orig.ny + dy, 0, Math.max(0, 1 - nh)),
            };
          }
          return { ...p, nw: clamp(d.orig.nw + dx, 0.05, 1 - p.nx) };
        })
      );
    }
    function onUp() {
      drag.current = null;
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [disp, sigAspect]);

  // ─── Export ───────────────────────────────────────────────
  async function sign() {
    if (!file || !sig || placements.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const png = await doc.embedPng(await (await fetch(sig.url)).arrayBuffer());
      const pages = doc.getPages();

      for (const pl of placements) {
        const page = pages[pl.page - 1];
        if (!page) continue;
        const { width: W, height: H } = page.getSize();
        const rot = ((page.getRotation().angle % 360) + 360) % 360;
        const sideways = rot === 90 || rot === 270;
        // Coordinates as the reader sees them: X from the left, Y from the top.
        const dw = sideways ? H : W;
        const dh = sideways ? W : H;
        const X = pl.nx * dw;
        const Y = pl.ny * dh;
        const w = pl.nw * dw;
        const h = w * sig.aspect;
        const size = { width: w, height: h };
        // Map those back into the page's own unrotated coordinate space.
        if (rot === 90) {
          page.drawImage(png, { ...size, x: Y + h, y: X, rotate: degrees(90) });
        } else if (rot === 180) {
          page.drawImage(png, { ...size, x: W - X, y: Y + h, rotate: degrees(180) });
        } else if (rot === 270) {
          page.drawImage(png, { ...size, x: W - Y - h, y: H - X, rotate: degrees(270) });
        } else {
          page.drawImage(png, { ...size, x: X, y: H - Y - h });
        }
      }

      const bytes = await doc.save();
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        `${file.name.replace(/\.pdf$/i, "")}-signed.pdf`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Signing failed");
    } finally {
      setBusy(false);
    }
  }

  const onPage = placements.filter((p) => p.page === pageNum);
  const TAB = "rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer";

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select the PDF you want to sign" />

      {file && (
        <>
          {/* Step 1 — build the signature */}
          <Card>
            <h3 className="mb-3 text-sm font-bold text-slate-900">1. Create your signature</h3>

            <div className="mb-4 flex flex-wrap gap-2">
              {(["draw", "type", "upload"] as SigMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`${TAB} ${
                    mode === m
                      ? "bg-brand-600 text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:border-brand-400"
                  }`}
                >
                  {m === "draw" ? "✍️ Draw" : m === "type" ? "⌨️ Type" : "🖼️ Upload"}
                </button>
              ))}
            </div>

            {mode !== "upload" && (
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Label>Ink</Label>
                <Select value={ink} onChange={(e) => setInk(e.target.value)} className="!w-auto">
                  {INKS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {mode === "draw" && (
              <div className="space-y-3">
                <canvas
                  ref={padRef}
                  width={760}
                  height={240}
                  onPointerDown={padDown}
                  onPointerMove={padMove}
                  onPointerUp={() => (drawing.current = false)}
                  onPointerLeave={() => (drawing.current = false)}
                  className="block h-auto w-full cursor-crosshair touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
                />
                <p className="text-xs text-slate-500">
                  Draw with a mouse, trackpad or finger — a touchscreen gives the most natural result.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => padRef.current && commitCanvas(padRef.current)}
                    disabled={!hasInk}
                  >
                    ✓ Use this signature
                  </Button>
                  <Button variant="secondary" onClick={clearPad}>
                    Clear
                  </Button>
                </div>
              </div>
            )}

            {mode === "type" && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Your name</Label>
                    <TextInput
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      placeholder="Alex Morgan"
                    />
                  </div>
                  <div>
                    <Label>Style</Label>
                    <Select value={font} onChange={(e) => setFont(e.target.value)}>
                      {FONTS.map((f) => (
                        <option key={f.label} value={f.css}>
                          {f.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div
                  className="flex min-h-[90px] items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4"
                  style={{ font: `54px ${font}`, color: ink }}
                >
                  {typed.trim() || "Preview"}
                </div>
                <Button onClick={useTyped} disabled={!typed.trim()}>
                  ✓ Use this signature
                </Button>
              </div>
            )}

            {mode === "upload" && (
              <div className="space-y-3">
                <FileDrop
                  accept="image/*"
                  onFiles={(l) => void onSigImage(l)}
                  hint="A photo or scan of your signature works fine"
                />
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={stripWhite}
                    onChange={(e) => setStripWhite(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Make the white paper background transparent
                </label>
              </div>
            )}

            {sig && (
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sig.url} alt="Your signature" className="max-h-16 w-auto" />
                <div className="text-sm font-medium text-emerald-700">Signature ready</div>
                <Button variant="ghost" className="ml-auto" onClick={() => setSig(null)}>
                  Redo
                </Button>
              </div>
            )}
          </Card>

          {/* Step 2 — place it on the page */}
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-900">2. Drag it where it belongs</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setPageNum((n) => Math.max(1, n - 1))}
                  disabled={pageNum <= 1}
                >
                  ◀
                </Button>
                <span className="text-sm font-medium text-slate-600">
                  Page {pageNum} of {pageCount || "…"}
                </span>
                <Button
                  variant="secondary"
                  onClick={() => setPageNum((n) => Math.min(pageCount, n + 1))}
                  disabled={pageNum >= pageCount}
                >
                  ▶
                </Button>
              </div>
            </div>

            <div className="flex justify-center overflow-hidden rounded-xl bg-slate-100 p-2">
              <div className="relative inline-block touch-none select-none">
                <canvas
                  ref={pageCanvas}
                  className="block max-h-[70vh] w-auto max-w-full rounded-lg shadow"
                />
                {sig &&
                  disp.w > 0 &&
                  onPage.map((p) => {
                    const w = p.nw * disp.w;
                    return (
                      <div
                        key={p.id}
                        onPointerDown={startDrag("move", p)}
                        className="absolute cursor-move rounded border-2 border-dashed border-brand-500/70 hover:border-brand-600"
                        style={{
                          left: p.nx * disp.w,
                          top: p.ny * disp.h,
                          width: w,
                          height: w * sigAspect,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sig.url}
                          alt="Signature placement"
                          draggable={false}
                          className="pointer-events-none h-full w-full"
                        />
                        <button
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => setPlacements((l) => l.filter((x) => x.id !== p.id))}
                          className="absolute -right-2.5 -top-2.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-[11px] font-bold text-white shadow"
                          aria-label="Remove this signature"
                        >
                          ✕
                        </button>
                        <div
                          onPointerDown={startDrag("resize", p)}
                          className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-brand-600 bg-white shadow"
                        />
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button onClick={addPlacement} disabled={!sig}>
                ➕ Place on page {pageNum}
              </Button>
              {!sig && (
                <span className="text-sm text-slate-500">Create a signature above first.</span>
              )}
              {placements.length > 0 && (
                <span className="text-sm text-slate-600">
                  {placements.length} signature{placements.length > 1 ? "s" : ""} placed — drag to move,
                  corner to resize
                </span>
              )}
            </div>
          </Card>

          {/* Step 3 — download */}
          <Card>
            <h3 className="mb-3 text-sm font-bold text-slate-900">3. Download the signed PDF</h3>
            {busy ? (
              <Spinner label="Signing…" />
            ) : (
              <Button onClick={() => void sign()} disabled={!sig || placements.length === 0}>
                🖋️ Sign &amp; download
              </Button>
            )}
            <p className="mt-3 text-xs text-slate-500">
              Your document and your signature are processed entirely on this device — nothing is
              uploaded, stored or sent anywhere.
            </p>
          </Card>
        </>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
