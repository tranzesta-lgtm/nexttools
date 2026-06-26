"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, Spinner, ErrorBox, Stat } from "@/components/ui";
import { formatBytes, downloadBlob, canvasToBlob, swapExt } from "@/lib/utils";

type LevelId = "low" | "balanced" | "strong";

interface Level {
  id: LevelId;
  name: string;
  hint: string;
  /** Render scale relative to 72-DPI page points (higher = sharper, larger) */
  scale: number;
  /** JPEG quality for the re-encoded page images */
  quality: number;
}

const LEVELS: Level[] = [
  { id: "low", name: "Less compression — best quality", hint: "Crisp text and images, modest size cut", scale: 2, quality: 0.82 },
  { id: "balanced", name: "Recommended — balanced", hint: "Great quality with strong savings", scale: 1.5, quality: 0.65 },
  { id: "strong", name: "Strong compression — smallest file", hint: "Maximum shrink for email & uploads", scale: 1, quality: 0.5 },
];

interface Result {
  blob: Blob;
  name: string;
  originalSize: number;
  pages: number;
}

export default function CompressPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [level, setLevel] = useState<LevelId>("balanced");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  async function onFiles(list: File[]) {
    setError("");
    setResult(null);
    const f = list[0];
    setFile(f);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
    } catch {
      setError("Could not read this PDF. It may be password-protected or corrupted.");
      setFile(null);
    }
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    const opts = LEVELS.find((l) => l.id === level)!;
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      const { PDFDocument } = await import("pdf-lib");

      const data = await file.arrayBuffer();
      const src = await pdfjs.getDocument({ data }).promise;
      const out = await PDFDocument.create();

      for (let n = 1; n <= src.numPages; n++) {
        setProgress(`Compressing page ${n} of ${src.numPages}…`);
        const page = await src.getPage(n);
        // Page size in PDF points (1pt = 1/72in) — keeps the output the same physical size
        const basis = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: opts.scale });

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext("2d")!;
        // JPEG has no transparency — paint white so the page background isn't black
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;

        const jpeg = await canvasToBlob(canvas, "image/jpeg", opts.quality);
        const embedded = await out.embedJpg(new Uint8Array(await jpeg.arrayBuffer()));
        const outPage = out.addPage([basis.width, basis.height]);
        outPage.drawImage(embedded, { x: 0, y: 0, width: basis.width, height: basis.height });

        canvas.width = 0;
        canvas.height = 0;
      }

      const bytes = await out.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      setResult({ blob, name: swapExt(file.name, "pdf").replace(/\.pdf$/i, "-compressed.pdf"), originalSize: file.size, pages: src.numPages });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  const saved = result ? Math.round((1 - result.blob.size / result.originalSize) * 100) : 0;

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select a PDF to shrink — nothing is uploaded" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600">
            <strong>{file.name}</strong> — {pageCount} {pageCount === 1 ? "page" : "pages"} · {formatBytes(file.size)}
          </p>
          <div className="max-w-md">
            <Label>Compression level</Label>
            <Select value={level} onChange={(e) => setLevel(e.target.value as LevelId)}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
            <p className="mt-2 text-xs text-slate-500">{LEVELS.find((l) => l.id === level)!.hint}</p>
          </div>
          <div className="mt-4">
            {busy ? (
              <Spinner label={progress || "Compressing on your device…"} />
            ) : (
              <Button onClick={() => void run()}>🗜️ Compress PDF</Button>
            )}
          </div>
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            ⚠️ Pages are re-rendered as optimized images, so the result looks identical but text is no longer selectable. Ideal for scans, photo-heavy and graphic PDFs.
          </p>
        </Card>
      )}

      <ErrorBox message={error} />

      {result && (
        <Card>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Original" value={formatBytes(result.originalSize)} />
            <Stat label="Compressed" value={formatBytes(result.blob.size)} accent />
            <Stat label={saved >= 0 ? "Smaller" : "Larger"} value={`${Math.abs(saved)}%`} accent={saved >= 0} />
          </div>
          {saved <= 0 && (
            <p className="mt-3 text-xs text-slate-500">
              This PDF was already highly optimized, so this level didn&apos;t shrink it. Try a stronger level, or keep your original.
            </p>
          )}
          <div className="mt-4">
            <Button onClick={() => downloadBlob(result.blob, result.name)}>⬇ Download compressed PDF</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
