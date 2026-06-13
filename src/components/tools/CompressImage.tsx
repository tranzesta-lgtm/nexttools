"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Spinner, ErrorBox } from "@/components/ui";
import { formatBytes, downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

interface Result {
  name: string;
  originalSize: number;
  blob: Blob;
  previewUrl: string;
}

export default function CompressImage() {
  const [quality, setQuality] = useState(0.7);
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function compress(list: File[], q: number) {
    setBusy(true);
    setError("");
    const out: Result[] = [];
    try {
      for (const file of list) {
        const img = await loadImage(file);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        // JPEG has no alpha — fill white so transparent PNGs don't go black
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, "image/jpeg", q);
        out.push({
          name: swapExt(file.name, "jpg"),
          originalSize: file.size,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }
      setResults(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed");
    } finally {
      setBusy(false);
    }
  }

  function onFiles(list: File[]) {
    setFiles(list);
    void compress(list, quality);
  }

  const totalBefore = results.reduce((s, r) => s + r.originalSize, 0);
  const totalAfter = results.reduce((s, r) => s + r.blob.size, 0);
  const saved = totalBefore > 0 ? Math.round((1 - totalAfter / totalBefore) * 100) : 0;

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/png,image/jpeg,image/webp"
        multiple
        onFiles={onFiles}
        hint="PNG, JPG or WebP — select multiple for batch compression"
      />

      {files.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-medium text-slate-700">
              Quality: <span className="font-bold text-brand-600">{Math.round(quality * 100)}%</span>
            </label>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round(quality * 100)}
              onChange={(e) => {
                const q = Number(e.target.value) / 100;
                setQuality(q);
              }}
              onMouseUp={() => void compress(files, quality)}
              onTouchEnd={() => void compress(files, quality)}
              className="w-full max-w-xs accent-brand-600"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            70% is the sweet spot for photos — big savings, no visible quality loss.
          </p>
        </Card>
      )}

      {busy && <Spinner label="Compressing on your device…" />}
      <ErrorBox message={error} />

      {!busy && results.length > 0 && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="font-bold text-emerald-600">{saved}% smaller</span>{" "}
              <span className="text-slate-500">
                — {formatBytes(totalBefore)} → {formatBytes(totalAfter)}
              </span>
            </div>
            {results.length > 1 && (
              <Button onClick={() => results.forEach((r) => downloadBlob(r.blob, r.name))}>
                ⬇ Download all ({results.length})
              </Button>
            )}
          </div>
          <ul className="space-y-3">
            {results.map((r) => (
              <li key={r.name} className="flex items-center gap-4 rounded-xl border border-slate-200 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.previewUrl} alt={r.name} className="h-14 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-800">{r.name}</div>
                  <div className="text-xs text-slate-500">
                    {formatBytes(r.originalSize)} →{" "}
                    <span className="font-semibold text-emerald-600">{formatBytes(r.blob.size)}</span>
                  </div>
                </div>
                <Button variant="secondary" onClick={() => downloadBlob(r.blob, r.name)}>
                  Download
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
