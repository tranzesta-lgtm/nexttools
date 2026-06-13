"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, TextInput, Label, Select, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/utils";

export default function RotatePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState(90);
  const [pagesInput, setPagesInput] = useState("all");
  const [busy, setBusy] = useState(false);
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
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const pages = doc.getPages();
      const targets =
        pagesInput.trim().toLowerCase() === "all"
          ? pages.map((_, i) => i + 1)
          : parsePageRanges(pagesInput, pageCount);
      if (targets.length === 0) throw new Error("No valid pages selected.");
      for (const p of targets) {
        const page = pages[p - 1];
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "rotated.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rotation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select a PDF to rotate" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600">
            <strong>{file.name}</strong> — {pageCount} pages
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Rotate by</Label>
              <Select value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
                <option value={90}>90° clockwise</option>
                <option value={180}>180°</option>
                <option value={270}>270° (90° counter-clockwise)</option>
              </Select>
            </div>
            <div>
              <Label>Pages (&quot;all&quot; or e.g. 1-3, 5)</Label>
              <TextInput value={pagesInput} onChange={(e) => setPagesInput(e.target.value)} />
            </div>
          </div>
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void run()}>🔃 Rotate PDF</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
