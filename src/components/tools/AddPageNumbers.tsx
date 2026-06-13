"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, TextInput, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob } from "@/lib/utils";

type Pos = "bl" | "bc" | "br" | "tl" | "tc" | "tr";

export default function AddPageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<Pos>("bc");
  const [format, setFormat] = useState<"n" | "page" | "pageofn">("n");
  const [start, setStart] = useState(1);
  const [fontSize, setFontSize] = useState(12);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      const margin = 30;
      pages.forEach((page, i) => {
        const num = start + i;
        const label =
          format === "n" ? `${num}` : format === "page" ? `Page ${num}` : `Page ${num} of ${start + total - 1}`;
        const { width, height } = page.getSize();
        const tw = font.widthOfTextAtSize(label, fontSize);
        const top = position[0] === "t";
        const col = position[1];
        const x = col === "l" ? margin : col === "r" ? width - margin - tw : (width - tw) / 2;
        const y = top ? height - margin - fontSize : margin;
        page.drawText(label, { x, y, size: fontSize, font, color: rgb(0.2, 0.2, 0.2) });
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "numbered.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add page numbers");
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
            <div>
              <Label>Position</Label>
              <Select value={position} onChange={(e) => setPosition(e.target.value as Pos)}>
                <option value="bc">Bottom center</option>
                <option value="bl">Bottom left</option>
                <option value="br">Bottom right</option>
                <option value="tc">Top center</option>
                <option value="tl">Top left</option>
                <option value="tr">Top right</option>
              </Select>
            </div>
            <div>
              <Label>Format</Label>
              <Select value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
                <option value="n">1, 2, 3…</option>
                <option value="page">Page 1, Page 2…</option>
                <option value="pageofn">Page 1 of N</option>
              </Select>
            </div>
            <div>
              <Label>Starting number</Label>
              <TextInput type="number" min={0} value={start} onChange={(e) => setStart(Number(e.target.value) || 1)} />
            </div>
            <div>
              <Label>Font size</Label>
              <Select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}>
                <option value={10}>10 pt</option>
                <option value={12}>12 pt</option>
                <option value={14}>14 pt</option>
              </Select>
            </div>
          </div>
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void run()}>🔢 Add page numbers</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
