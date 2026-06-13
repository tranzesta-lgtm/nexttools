"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, TextInput, Spinner, ErrorBox } from "@/components/ui";
import { formatBytes, downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

const PRESETS = [
  { label: "Instagram Post 1080×1080", w: 1080, h: 1080 },
  { label: "Instagram Story 1080×1920", w: 1080, h: 1920 },
  { label: "YouTube Thumbnail 1280×720", w: 1280, h: 720 },
  { label: "X Header 1500×500", w: 1500, h: 500 },
];

export default function ResizeImage() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [locked, setLocked] = useState(true);
  const [scale, setScale] = useState("100");
  const [result, setResult] = useState<{ blob: Blob; previewUrl: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFiles(list: File[]) {
    const f = list[0];
    setError("");
    setResult(null);
    setScale("100");
    setLocked(true);
    try {
      const image = await loadImage(f);
      setFile(f);
      setImg(image);
      setWidth(image.naturalWidth);
      setHeight(image.naturalHeight);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load image");
    }
  }

  function onWidthChange(value: number) {
    setWidth(value);
    if (locked && img && value > 0) {
      setHeight(Math.max(1, Math.round((value * img.naturalHeight) / img.naturalWidth)));
    }
    setScale("");
  }

  function onHeightChange(value: number) {
    setHeight(value);
    if (locked && img && value > 0) {
      setWidth(Math.max(1, Math.round((value * img.naturalWidth) / img.naturalHeight)));
    }
    setScale("");
  }

  function onScale(pct: string) {
    setScale(pct);
    if (!img || !pct) return;
    const p = Number(pct) / 100;
    setWidth(Math.max(1, Math.round(img.naturalWidth * p)));
    setHeight(Math.max(1, Math.round(img.naturalHeight * p)));
  }

  function applyPreset(w: number, h: number) {
    setLocked(false);
    setWidth(w);
    setHeight(h);
    setScale("");
  }

  async function resize() {
    if (!img || !file || width < 1 || height < 1) return;
    setBusy(true);
    setError("");
    try {
      const isJpeg = file.type === "image/jpeg";
      const mime = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (isJpeg) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await canvasToBlob(canvas, mime, mime === "image/jpeg" ? 0.92 : undefined);
      const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
      const base = swapExt(file.name, ext).replace(/\.[^.]+$/, "");
      setResult({
        blob,
        previewUrl: URL.createObjectURL(blob),
        name: `${base}-${width}x${height}.${ext}`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Resize failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/png,image/jpeg,image/webp"
        onFiles={onFiles}
        hint="PNG, JPG or WebP — one image at a time"
      />

      {img && file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600">
            Original:{" "}
            <span className="font-semibold text-slate-800">
              {img.naturalWidth} × {img.naturalHeight} px
            </span>{" "}
            — {formatBytes(file.size)}
          </p>

          <div className="grid items-end gap-4 sm:grid-cols-4">
            <div>
              <Label>Width (px)</Label>
              <TextInput
                type="number"
                min={1}
                value={width || ""}
                onChange={(e) => onWidthChange(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Height (px)</Label>
              <TextInput
                type="number"
                min={1}
                value={height || ""}
                onChange={(e) => onHeightChange(Number(e.target.value))}
              />
            </div>
            <div>
              <Button
                variant={locked ? "primary" : "secondary"}
                className="w-full"
                onClick={() => setLocked((l) => !l)}
                title="Lock aspect ratio"
              >
                {locked ? "🔒 Ratio locked" : "🔓 Ratio free"}
              </Button>
            </div>
            <div>
              <Label>Quick scale</Label>
              <Select value={scale} onChange={(e) => onScale(e.target.value)}>
                <option value="">Custom</option>
                <option value="25">25%</option>
                <option value="50">50%</option>
                <option value="75">75%</option>
                <option value="100">100%</option>
              </Select>
            </div>
          </div>

          <div className="mt-4">
            <Label>Presets</Label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <Button key={p.label} variant="secondary" onClick={() => applyPreset(p.w, p.h)}>
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <Button onClick={() => void resize()} disabled={busy || width < 1 || height < 1}>
              Resize image
            </Button>
          </div>
        </Card>
      )}

      {busy && <Spinner label="Resizing on your device…" />}
      <ErrorBox message={error} />

      {!busy && result && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="font-bold text-emerald-600">
                {width} × {height} px
              </span>{" "}
              <span className="text-slate-500">— {formatBytes(result.blob.size)}</span>
            </div>
            <Button onClick={() => downloadBlob(result.blob, result.name)}>⬇ Download</Button>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.previewUrl}
            alt="Resized preview"
            className="max-h-96 w-auto max-w-full rounded-xl border border-slate-200"
          />
        </Card>
      )}
    </div>
  );
}
