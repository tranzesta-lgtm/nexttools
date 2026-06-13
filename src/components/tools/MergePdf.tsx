"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, Spinner, ErrorBox } from "@/components/ui";
import { formatBytes, downloadBlob } from "@/lib/utils";

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function move(index: number, dir: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function merge() {
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(new Blob([out as BlobPart], { type: "application/pdf" }), "merged.pdf");
    } catch (e) {
      setError(
        e instanceof Error
          ? `Merge failed: ${e.message}`
          : "Merge failed — one of the files may be corrupted or password-protected."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop
        accept="application/pdf"
        multiple
        onFiles={(list) => setFiles((prev) => [...prev, ...list])}
        hint="Select two or more PDF files"
      />

      {files.length > 0 && (
        <Card>
          <h3 className="mb-3 text-sm font-semibold text-slate-700">
            {files.length} file{files.length > 1 ? "s" : ""} — use arrows to set the merge order
          </h3>
          <ul className="space-y-2">
            {files.map((f, i) => (
              <li
                key={`${f.name}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-slate-800">{f.name}</div>
                  <div className="text-xs text-slate-500">{formatBytes(f.size)}</div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                    ↑
                  </Button>
                  <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Move down">
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                    aria-label="Remove"
                  >
                    ✕
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            {busy ? (
              <Spinner label="Merging on your device…" />
            ) : (
              <Button onClick={() => void merge()} disabled={files.length < 2}>
                📚 Merge {files.length} PDFs
              </Button>
            )}
          </div>
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
