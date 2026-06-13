"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, Spinner, ErrorBox, Stat } from "@/components/ui";
import { downloadBlob, loadImage, canvasToBlob, swapExt } from "@/lib/utils";

type Rect = { x: number; y: number; w: number; h: number };
type Mode = "move" | "nw" | "ne" | "sw" | "se";
type Drag = { mode: Mode; startX: number; startY: number; orig: Rect } | null;

const RATIOS: { label: string; value: number | null }[] = [
  { label: "Free", value: null },
  { label: "Square 1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4 (portrait)", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
  { label: "9:16 (story)", value: 9 / 16 },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export default function CropImage() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [disp, setDisp] = useState({ w: 0, h: 0 });
  const [sel, setSel] = useState<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const [ratio, setRatio] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<Drag>(null);

  // Measure the rendered image and (re)scale the selection proportionally.
  const measure = useCallback(() => {
    const el = imgRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setDisp((prev) => {
      if (prev.w && r.width) {
        const sx = r.width / prev.w;
        const sy = r.height / prev.h;
        setSel((s) => ({ x: s.x * sx, y: s.y * sy, w: s.w * sx, h: s.h * sy }));
      }
      return { w: r.width, h: r.height };
    });
  }, []);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  async function onFiles(list: File[]) {
    setError("");
    try {
      const f = list[0];
      setFile(f);
      const image = await loadImage(f);
      setImg(image);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load image");
    }
  }

  function onImgLoad() {
    const el = imgRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setDisp({ w: r.width, h: r.height });
    // Default selection: centered 80%
    setSel({ x: r.width * 0.1, y: r.height * 0.1, w: r.width * 0.8, h: r.height * 0.8 });
  }

  const startDrag = (mode: Mode) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = { mode, startX: e.clientX, startY: e.clientY, orig: { ...sel } };
  };

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const o = d.orig;
      let next: Rect = { ...o };

      if (d.mode === "move") {
        next.x = clamp(o.x + dx, 0, disp.w - o.w);
        next.y = clamp(o.y + dy, 0, disp.h - o.h);
      } else {
        // Resize from the grabbed corner; opposite corner stays fixed.
        const right = o.x + o.w;
        const bottom = o.y + o.h;
        if (d.mode === "nw") {
          next.x = clamp(o.x + dx, 0, right - 20);
          next.y = clamp(o.y + dy, 0, bottom - 20);
          next.w = right - next.x;
          next.h = bottom - next.y;
        } else if (d.mode === "ne") {
          next.y = clamp(o.y + dy, 0, bottom - 20);
          next.w = clamp(o.w + dx, 20, disp.w - o.x);
          next.h = bottom - next.y;
        } else if (d.mode === "sw") {
          next.x = clamp(o.x + dx, 0, right - 20);
          next.w = right - next.x;
          next.h = clamp(o.h + dy, 20, disp.h - o.y);
        } else {
          next.w = clamp(o.w + dx, 20, disp.w - o.x);
          next.h = clamp(o.h + dy, 20, disp.h - o.y);
        }
        // Apply aspect ratio (height follows width), keep anchored corner.
        if (ratio) {
          const newH = next.w / ratio;
          if (d.mode === "nw" || d.mode === "ne") {
            next.y = bottom - newH;
            if (next.y < 0) { next.y = 0; next.h = bottom; next.w = bottom * ratio; }
            else next.h = newH;
          } else {
            next.h = newH;
            if (next.y + next.h > disp.h) { next.h = disp.h - next.y; next.w = next.h * ratio; }
          }
        }
      }
      setSel(next);
    }
    function onUp() { drag.current = null; }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [disp, ratio]);

  function applyRatio(r: number | null) {
    setRatio(r);
    if (r && disp.w) {
      // Re-fit current selection to the new ratio, centered on its current center.
      const cx = sel.x + sel.w / 2;
      const cy = sel.y + sel.h / 2;
      let w = sel.w;
      let h = w / r;
      if (h > disp.h) { h = disp.h; w = h * r; }
      if (w > disp.w) { w = disp.w; h = w / r; }
      setSel({
        x: clamp(cx - w / 2, 0, disp.w - w),
        y: clamp(cy - h / 2, 0, disp.h - h),
        w, h,
      });
    }
  }

  const scale = img && disp.w ? img.naturalWidth / disp.w : 1;
  const outW = Math.round(sel.w * scale);
  const outH = Math.round(sel.h * scale);

  async function crop() {
    if (!img || !file) return;
    setBusy(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, outW);
      canvas.height = Math.max(1, outH);
      const ctx = canvas.getContext("2d")!;
      const isJpeg = /\.jpe?g$/i.test(file.name);
      if (isJpeg) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, sel.x * scale, sel.y * scale, sel.w * scale, sel.h * scale, 0, 0, canvas.width, canvas.height);
      const mime = isJpeg ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvas, mime, isJpeg ? 0.92 : undefined);
      downloadBlob(blob, swapExt(file.name, isJpeg ? "jpg" : "png").replace(/(\.\w+)$/, "-cropped$1"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Crop failed");
    } finally {
      setBusy(false);
    }
  }

  const HANDLE = "absolute h-3.5 w-3.5 rounded-full bg-white border-2 border-brand-600 shadow";

  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" onFiles={onFiles} hint="Any image — drag the corners to set the crop area" />

      {img && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Label>Aspect ratio</Label>
            <Select
              value={RATIOS.findIndex((r) => r.value === ratio)}
              onChange={(e) => applyRatio(RATIOS[Number(e.target.value)].value)}
              className="!w-auto"
            >
              {RATIOS.map((r, i) => (
                <option key={r.label} value={i}>{r.label}</option>
              ))}
            </Select>
          </div>

          <div className="relative flex justify-center overflow-hidden rounded-xl bg-slate-100 p-2">
            <div className="relative inline-block touch-none select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={URL.createObjectURL(file!)}
                alt="To crop"
                onLoad={onImgLoad}
                draggable={false}
                className="block max-h-[60vh] w-auto max-w-full rounded-lg"
              />
              {disp.w > 0 && (
                <>
                  {/* Dim outside the selection */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-lg"
                    style={{
                      clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${sel.x}px ${sel.y}px, ${sel.x}px ${sel.y + sel.h}px, ${sel.x + sel.w}px ${sel.y + sel.h}px, ${sel.x + sel.w}px ${sel.y}px, ${sel.x}px ${sel.y}px)`,
                      background: "rgba(15,23,42,0.5)",
                    }}
                  />
                  {/* Selection box */}
                  <div
                    onPointerDown={startDrag("move")}
                    className="absolute cursor-move border-2 border-brand-500"
                    style={{ left: sel.x, top: sel.y, width: sel.w, height: sel.h }}
                  >
                    <div className={`${HANDLE} -left-2 -top-2 cursor-nwse-resize`} onPointerDown={startDrag("nw")} />
                    <div className={`${HANDLE} -right-2 -top-2 cursor-nesw-resize`} onPointerDown={startDrag("ne")} />
                    <div className={`${HANDLE} -left-2 -bottom-2 cursor-nesw-resize`} onPointerDown={startDrag("sw")} />
                    <div className={`${HANDLE} -right-2 -bottom-2 cursor-nwse-resize`} onPointerDown={startDrag("se")} />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Crop width" value={`${outW}px`} accent />
            <Stat label="Crop height" value={`${outH}px`} />
            <Stat label="Original" value={`${img.naturalWidth}×${img.naturalHeight}`} />
          </div>

          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void crop()} disabled={outW < 1 || outH < 1}>✂️ Crop & download</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
