"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, TextInput, Label, Spinner, ErrorBox } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/utils";

export default function DeletePdfPages() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [toDelete, setToDelete] = useState("");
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

  const deleting = parsePageRanges(toDelete, pageCount);
  const remaining = pageCount - deleting.length;

  async function run() {
    if (!file) return;
    if (deleting.length === 0) {
      setError("Enter at least one valid page to delete.");
      return;
    }
    if (remaining <= 0) {
      setError("You can't delete every page — at least one must remain.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const keep = [];
      for (let i = 1; i <= pageCount; i++) if (!deleting.includes(i)) keep.push(i - 1);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, keep);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "cleaned.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf" onFiles={onFiles} hint="Select a PDF" />

      {file && (
        <Card>
          <p className="mb-4 text-sm text-slate-600">
            <strong>{file.name}</strong> — {pageCount} pages
          </p>
          <Label>Pages to delete (e.g. 2, 5-7)</Label>
          <TextInput value={toDelete} onChange={(e) => setToDelete(e.target.value)} placeholder="e.g. 1, 3-4" />
          {toDelete && (
            <p className="mt-2 text-sm text-slate-600">
              Deleting <strong className="text-rose-600">{deleting.length}</strong> page
              {deleting.length === 1 ? "" : "s"} —{" "}
              <strong className="text-emerald-600">{Math.max(remaining, 0)}</strong> will remain.
            </p>
          )}
          <div className="mt-4">
            {busy ? <Spinner /> : <Button onClick={() => void run()} disabled={deleting.length === 0}>🗑️ Delete pages</Button>}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
