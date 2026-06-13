"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, TextInput, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob } from "@/lib/utils";

function hexToRgb01(hex: string): [number, number, number] {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16) / 255;
  const g = parseInt(m.slice(2, 4), 16) / 255;
  const b = parseInt(m.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export default function WatermarkPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [style, setStyle] = useState<"diagonal" | "horizontal" | "tiled">("diagonal");
  const [opacity, setOpacity] = useState(15);
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState("#ff0000");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const [r, g, b] = hexToRgb01(color);
      const col = rgb(r, g, b);
      const op = opacity / 100;

      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const tw = font.widthOfTextAtSize(text, fontSize);
        if (style === "diagonal") {
          page.drawText(text, {
            x: width / 2 - (tw / 2) * Math.cos(Math.PI / 4),
            y: height / 2 - (tw / 2) * Math.sin(Math.PI / 4),
            size: fontSize, font, color: col, opacity: op, rotate: degrees(45),
          });
        } else if (style === "horizontal") {
          page.drawText(text, {
            x: (width - tw) / 2, y: height / 2, size: fontSize, font, color: col, opacity: op,
          });
        } else {
          const stw = font.widthOfTextAtSize(text, fontSize * 0.5);
          for (let row = 0; row < 3; row++) {
            for (let cinx = 0; cinx < 3; cinx++) {
              page.drawText(text, {
                x: (width / 3) * cinx + (width / 3 - stw) / 2,
                y: (height / 3) * row + height / 6,
                size: fontSize * 0.5, font, color: col, opacity: op, rotate: degrees(30),
              });
            }
          }
        }
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "watermarked.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Watermark failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={(l) => { setFile(l[0]); setError(""); }} hint="Select a PDF" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600"><strong>{file.name}</strong></p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Watermark text</Label>
              <TextInput value={text} onChange={(e) => setText(e.target.value)} />
            </div>
            <div>
              <Label>Style</Label>
              <Select value={style} onChange={(e) => setStyle(e.target.value as typeof style)}>
                <option value="diagonal">Diagonal (center)</option>
                <option value="horizontal">Horizontal (center)</option>
                <option value="tiled">Tiled 3×3</option>
              </Select>
            </div>
            <div>
              <Label>Font size</Label>
              <Select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}>
                <option value={24}>24</option>
                <option value={36}>36</option>
                <option value={48}>48</option>
                <option value={60}>60</option>
              </Select>
            </div>
            <div>
              <Label>Opacity: <span className="font-bold text-brand-600">{opacity}%</span></Label>
              <input type="range" min={5} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="mt-2 w-full accent-brand-600" />
            </div>
            <div>
              <Label>Color</Label>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-300" />
            </div>
          </div>
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void run()} disabled={!text}>💧 Add watermark</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
