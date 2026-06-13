"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, formatBytes, loadImage, canvasToBlob } from "@/lib/utils";

const SIZES: Record<string, [number, number] | null> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  fit: null,
};
const MARGINS: Record<string, number> = { none: 0, small: 20, normal: 40 };

export default function ImageToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState("a4");
  const [margin, setMargin] = useState("normal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function move(index: number, dir: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const t = index + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[index], next[t]] = [next[t], next[index]];
      return next;
    });
  }

  async function toPngBytes(file: File): Promise<ArrayBuffer> {
    const img = await loadImage(file);
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, "image/png");
    return blob.arrayBuffer();
  }

  async function run() {
    if (files.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const m = MARGINS[margin];

      for (const file of files) {
        const isJpg = /\.jpe?g$/i.test(file.name);
        const isPng = /\.png$/i.test(file.name);
        let embedded;
        if (isJpg) embedded = await doc.embedJpg(await file.arrayBuffer());
        else if (isPng) embedded = await doc.embedPng(await file.arrayBuffer());
        else embedded = await doc.embedPng(await toPngBytes(file));

        const dims = SIZES[size];
        const iw = embedded.width;
        const ih = embedded.height;
        if (dims === null) {
          const page = doc.addPage([iw + m * 2, ih + m * 2]);
          page.drawImage(embedded, { x: m, y: m, width: iw, height: ih });
        } else {
          const [pw, ph] = dims;
          const page = doc.addPage([pw, ph]);
          const availW = pw - m * 2;
          const availH = ph - m * 2;
          const scale = Math.min(availW / iw, availH / ih);
          const w = iw * scale;
          const h = ih * scale;
          page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "images.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/png,image/jpeg,image/webp"
        multiple
        onFiles={(l) => setFiles((prev) => [...prev, ...l])}
        hint="Select images — they become PDF pages in order"
      />

      {files.length > 0 && (
        <Card>
          <h3 className="mb-3 text-sm font-semibold text-slate-700">{files.length} image(s) — reorder with arrows</h3>
          <ul className="space-y-2">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-slate-800">{f.name}</div>
                  <div className="text-xs text-slate-500">{formatBytes(f.size)}</div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}>↑</Button>
                  <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === files.length - 1}>↓</Button>
                  <Button variant="ghost" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}>✕</Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Page size</Label>
              <Select value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to image</option>
              </Select>
            </div>
            <div>
              <Label>Margin</Label>
              <Select value={margin} onChange={(e) => setMargin(e.target.value)}>
                <option value="none">None</option>
                <option value="small">Small</option>
                <option value="normal">Normal</option>
              </Select>
            </div>
          </div>
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void run()}>🖼️ Create PDF</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
