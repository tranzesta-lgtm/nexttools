"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Label, Select, TextInput, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, canvasToBlob, parsePageRanges } from "@/lib/utils";

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState(2);
  const [pagesInput, setPagesInput] = useState("all");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function onFiles(list: File[]) {
    setError("");
    const f = list[0];
    setFile(f);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
    } catch {
      setError("Could not read this PDF.");
    }
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      const data = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data }).promise;

      const targets =
        pagesInput.trim().toLowerCase() === "all"
          ? Array.from({ length: pdf.numPages }, (_, i) => i + 1)
          : parsePageRanges(pagesInput, pdf.numPages);
      if (targets.length === 0) throw new Error("No valid pages selected.");

      const mime = format === "png" ? "image/png" : "image/jpeg";
      const ext = format === "png" ? "png" : "jpg";
      const images: { name: string; blob: Blob }[] = [];

      for (let idx = 0; idx < targets.length; idx++) {
        const n = targets[idx];
        setProgress(`Rendering page ${n} (${idx + 1} of ${targets.length})…`);
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;
        if (format === "jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        await page.render({ canvasContext: ctx, viewport }).promise;
        images.push({ name: `page-${n}.${ext}`, blob: await canvasToBlob(canvas, mime, format === "jpeg" ? 0.92 : undefined) });
      }

      if (images.length === 1) {
        downloadBlob(images[0].blob, images[0].name);
      } else {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        images.forEach((im) => zip.file(im.name, im.blob));
        downloadBlob(await zip.generateAsync({ type: "blob" }), "pdf-images.zip");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select a PDF to convert to images" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600"><strong>{file.name}</strong> — {pageCount} pages</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>Format</Label>
              <Select value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
                <option value="png">PNG (lossless)</option>
                <option value="jpeg">JPG (smaller)</option>
              </Select>
            </div>
            <div>
              <Label>Resolution</Label>
              <Select value={scale} onChange={(e) => setScale(Number(e.target.value))}>
                <option value={1}>1× (standard)</option>
                <option value={2}>2× (high)</option>
                <option value={3}>3× (max)</option>
              </Select>
            </div>
            <div>
              <Label>Pages</Label>
              <TextInput value={pagesInput} onChange={(e) => setPagesInput(e.target.value)} placeholder="all or 1-3, 5" />
            </div>
          </div>
          <div className="mt-4">
            {busy ? <Spinner label={progress || "Rendering…"} /> : <Button onClick={() => void run()}>📸 Convert to images</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
