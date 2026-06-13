"use client";

import { useEffect, useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, TextArea, CopyButton } from "@/components/ui";
import { formatBytes } from "@/lib/utils";

const ALGOS = ["SHA-256", "SHA-1", "SHA-384", "SHA-512"] as const;

async function hash(algo: string, data: BufferSource): Promise<string> {
  const buf = await crypto.subtle.digest(algo, data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function HashGenerator() {
  const [tab, setTab] = useState<"text" | "file">("text");
  const [text, setText] = useState("");
  const [upper, setUpper] = useState(false);
  const [results, setResults] = useState<Record<string, string>>({});
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);

  useEffect(() => {
    if (tab !== "text") return;
    let cancelled = false;
    const t = setTimeout(async () => {
      if (!text) { setResults({}); return; }
      const data = new TextEncoder().encode(text);
      const out: Record<string, string> = {};
      for (const a of ALGOS) out[a] = await hash(a, data);
      if (!cancelled) setResults(out);
    }, 200);
    return () => { cancelled = true; clearTimeout(t); };
  }, [text, tab]);

  async function onFiles(list: File[]) {
    const file = list[0];
    setFileInfo({ name: file.name, size: file.size });
    const data = await file.arrayBuffer();
    const out: Record<string, string> = {};
    for (const a of ALGOS) out[a] = await hash(a, data);
    setResults(out);
  }

  const fmt = (h: string) => (upper ? h.toUpperCase() : h);

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <Button variant={tab === "text" ? "primary" : "secondary"} onClick={() => { setTab("text"); setResults({}); }}>Text</Button>
        <Button variant={tab === "file" ? "primary" : "secondary"} onClick={() => { setTab("file"); setResults({}); }}>File</Button>
      </div>

      {tab === "text" ? (
        <Card>
          <TextArea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type text to hash live…" />
        </Card>
      ) : (
        <>
          <FileDrop accept="*/*" onFiles={onFiles} hint="Any file — verify downloads & checksums" />
          {fileInfo && <p className="text-sm text-slate-600"><strong>{fileInfo.name}</strong> · {formatBytes(fileInfo.size)}</p>}
        </>
      )}

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} className="accent-brand-600" />
        UPPERCASE output
      </label>

      {ALGOS.map((a) => (
        results[a] ? (
          <Card key={a}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-brand-600">{a}</span>
              <CopyButton text={fmt(results[a])} className="!px-2 !py-1 !text-xs" />
            </div>
            <code className="block break-all font-mono text-xs text-slate-700">{fmt(results[a])}</code>
          </Card>
        ) : null
      ))}

      <p className="text-xs text-slate-400">
        🔒 Computed locally with the Web Crypto API — nothing is uploaded.
      </p>
    </div>
  );
}
