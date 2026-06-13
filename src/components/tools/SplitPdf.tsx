"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, TextInput, Label, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/utils";

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<"range" | "each">("range");
  const [ranges, setRanges] = useState("1-1");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFiles(list: File[]) {
    setError("");
    const f = list[0];
    setFile(f);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const n = doc.getPageCount();
      setPageCount(n);
      setRanges(`1-${n}`);
    } catch {
      setError("Could not read this PDF — it may be corrupted or password-protected.");
    }
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });

      if (mode === "range") {
        const pages = parsePageRanges(ranges, pageCount);
        if (pages.length === 0) throw new Error("No valid pages in that range.");
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, pages.map((p) => p - 1));
        copied.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "extracted.pdf");
      } else {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        for (let i = 0; i < pageCount; i++) {
          const out = await PDFDocument.create();
          const [pg] = await out.copyPages(src, [i]);
          out.addPage(pg);
          const bytes = await out.save();
          zip.file(`page-${i + 1}.pdf`, bytes);
        }
        const blob = await zip.generateAsync({ type: "blob" });
        downloadBlob(blob, "split.zip");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Split failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select a PDF to split" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600">
            <strong>{file.name}</strong> — {pageCount} pages
          </p>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={mode === "range"} onChange={() => setMode("range")} className="accent-brand-600" />
              Extract specific pages into one PDF
            </label>
            {mode === "range" && (
              <div className="pl-6">
                <Label>Pages (e.g. 1-3, 5, 8-10)</Label>
                <TextInput value={ranges} onChange={(e) => setRanges(e.target.value)} />
              </div>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={mode === "each"} onChange={() => setMode("each")} className="accent-brand-600" />
              Split every page into a separate file (ZIP)
            </label>
          </div>
          <div className="mt-4">
            {busy ? <Spinner label="Splitting…" /> : <Button onClick={() => void run()}>✂️ Split PDF</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
