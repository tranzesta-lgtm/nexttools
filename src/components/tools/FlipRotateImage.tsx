"use client";

import { useEffect, useRef, useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

export default function FlipRotateImage() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState(0); // 0,90,180,270
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  async function onFiles(list: File[]) {
    setError("");
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    try {
      const f = list[0];
      setFile(f);
      setImg(await loadImage(f));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load image");
    }
  }

  function render(canvas: HTMLCanvasElement, source: HTMLImageElement) {
    const swap = rotation === 90 || rotation === 270;
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    canvas.width = swap ? h : w;
    canvas.height = swap ? w : h;
    const ctx = canvas.getContext("2d")!;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(source, -w / 2, -h / 2);
    ctx.restore();
  }

  useEffect(() => {
    if (img && canvasRef.current) render(canvasRef.current, img);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, rotation, flipH, flipV]);

  async function download() {
    if (!img || !file) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      render(canvas, img);
      const isJpeg = /\.jpe?g$/i.test(file.name);
      if (isJpeg) {
        const ctx = canvas.getContext("2d")!;
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.putImageData(data, 0, 0);
      }
      const mime = isJpeg ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvas, mime, isJpeg ? 0.92 : undefined);
      downloadBlob(blob, swapExt(file.name, isJpeg ? "jpg" : "png"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" onFiles={onFiles} hint="Any image — JPG, PNG, WebP, GIF" />

      {img && (
        <Card>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 270) % 360)}>
              ↺ Rotate left
            </Button>
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
              ↻ Rotate right
            </Button>
            <Button variant="secondary" onClick={() => setFlipH((v) => !v)}>
              ↔ Flip horizontal
            </Button>
            <Button variant="secondary" onClick={() => setFlipV((v) => !v)}>
              ↕ Flip vertical
            </Button>
          </div>
          <div className="mt-4 flex justify-center rounded-xl bg-slate-100 p-4">
            <canvas ref={canvasRef} className="max-h-80 max-w-full rounded-lg object-contain" />
          </div>
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void download()}>⬇ Download result</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
