"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, Spinner, ErrorBox } from "@/components/ui";
import { formatBytes, downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

type Format = "png" | "jpeg" | "webp";

const FORMATS: { value: Format; label: string; mime: string; ext: string; lossy: boolean }[] = [
  { value: "png", label: "PNG", mime: "image/png", ext: "png", lossy: false },
  { value: "jpeg", label: "JPEG", mime: "image/jpeg", ext: "jpg", lossy: true },
  { value: "webp", label: "WebP", mime: "image/webp", ext: "webp", lossy: true },
];

interface Result {
  name: string;
  originalSize: number;
  blob: Blob;
  previewUrl: string;
}

export default function ConvertImage() {
  const [format, setFormat] = useState<Format>("png");
  const [quality, setQuality] = useState(0.9);
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const target = FORMATS.find((f) => f.value === format)!;

  async function convert(list: File[], fmt: Format, q: number) {
    if (list.length === 0) return;
    const def = FORMATS.find((f) => f.value === fmt)!;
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
        if (def.value === "jpeg") {
          // JPEG has no alpha — fill white so transparent PNGs don't go black
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, def.mime, def.lossy ? q : undefined);
        out.push({
          name: swapExt(file.name, def.ext),
          originalSize: file.size,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }
      setResults(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setBusy(false);
    }
  }

  function onFiles(list: File[]) {
    setFiles(list);
    void convert(list, format, quality);
  }

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/png,image/jpeg,image/webp"
        multiple
        onFiles={onFiles}
        hint="PNG, JPG or WebP — select multiple for batch conversion"
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Convert to</Label>
            <Select
              value={format}
              onChange={(e) => {
                const fmt = e.target.value as Format;
                setFormat(fmt);
                void convert(files, fmt, quality);
              }}
            >
              {FORMATS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </Select>
          </div>
          {target.lossy && (
            <div>
              <Label>
                Quality:{" "}
                <span className="font-bold text-brand-600">{Math.round(quality * 100)}%</span>
              </Label>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(quality * 100)}
                onChange={(e) => setQuality(Number(e.target.value) / 100)}
                onMouseUp={() => void convert(files, format, quality)}
                onTouchEnd={() => void convert(files, format, quality)}
                className="mt-2 w-full accent-brand-600"
              />
            </div>
          )}
        </div>
      </Card>

      {busy && <Spinner label="Converting on your device…" />}
      <ErrorBox message={error} />

      {!busy && results.length > 0 && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-700">
              {results.length} {results.length === 1 ? "image" : "images"} converted to{" "}
              <span className="text-emerald-600">{target.label}</span>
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
