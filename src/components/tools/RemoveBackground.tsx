"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Spinner, ErrorBox, Label } from "@/components/ui";
import { downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

const CHECKER =
  "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%) 50% / 20px 20px";

export default function RemoveBackground() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState("");
  const [bgColor, setBgColor] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function onFiles(list: File[]) {
    const f = list[0];
    setFile(f);
    setOriginalUrl(URL.createObjectURL(f));
    setResultBlob(null);
    setResultUrl("");
    setBgColor("");
    setError("");
    setBusy(true);
    setStatus("Loading AI model (downloads once, ~40 MB)…");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(f, {
        progress: (key: string, current: number, total: number) => {
          const pct = total ? Math.round((current / total) * 100) : 0;
          setStatus(
            key.startsWith("fetch")
              ? `Downloading model… ${pct}%`
              : `Processing image… ${pct}%`
          );
        },
      });
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(
        e instanceof Error
          ? `Background removal failed: ${e.message}`
          : "Background removal failed."
      );
    } finally {
      setBusy(false);
      setStatus("");
    }
  }

  async function applyBgAndDownload() {
    if (!resultBlob || !file) return;
    if (!bgColor) {
      downloadBlob(resultBlob, swapExt(file.name, "png"));
      return;
    }
    const img = await loadImage(new File([resultBlob], "cut.png"));
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(blob, swapExt(file.name, "png"));
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" onFiles={onFiles} hint="Photos with a clear subject work best" />

      {busy && (
        <Card>
          <Spinner label={status || "Working…"} />
          <p className="mt-2 text-xs text-slate-500">
            The AI runs entirely in your browser. The first run downloads the model; later runs are instant.
          </p>
        </Card>
      )}

      <ErrorBox message={error} />

      {resultUrl && !busy && (
        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Original</Label>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={originalUrl} alt="Original" className="w-full rounded-xl object-contain" />
            </div>
            <div>
              <Label>Background removed</Label>
              <div className="rounded-xl p-2" style={{ background: bgColor || CHECKER }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resultUrl} alt="Result" className="w-full rounded-lg object-contain" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Label>Background:</Label>
            <button
              onClick={() => setBgColor("")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${!bgColor ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-300"}`}
            >
              Transparent
            </button>
            <input
              type="color"
              value={bgColor || "#ffffff"}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded-lg border border-slate-300"
            />
            <Button onClick={() => void applyBgAndDownload()}>⬇ Download PNG</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
