"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, TextArea, CopyButton, ErrorBox } from "@/components/ui";
import { formatBytes } from "@/lib/utils";

function encodeText(s: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  let b64 = btoa(bin);
  if (urlSafe) b64 = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return b64;
}

function decodeText(s: string): string {
  let b64 = s.replace(/-/g, "+").replace(/_/g, "/").trim();
  while (b64.length % 4) b64 += "=";
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function Base64Encode() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [fileResult, setFileResult] = useState("");
  const [error, setError] = useState("");

  let output = "";
  try {
    output = input ? (mode === "encode" ? encodeText(input, urlSafe) : decodeText(input)) : "";
  } catch {
    output = "";
  }
  const decodeError = mode === "decode" && input && !output ? "Invalid Base64 input" : "";

  function onFiles(list: File[]) {
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setFileResult(result.split(",")[1] ?? "");
    };
    reader.onerror = () => setError("Could not read file");
    reader.readAsDataURL(list[0]);
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <Button variant={mode === "encode" ? "primary" : "secondary"} onClick={() => setMode("encode")}>Encode</Button>
        <Button variant={mode === "decode" ? "primary" : "secondary"} onClick={() => setMode("decode")}>Decode</Button>
      </div>

      <Card>
        <TextArea
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "encode" ? "Text to encode…" : "Base64 to decode…"}
        />
        {mode === "encode" && (
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} className="accent-brand-600" />
            URL-safe (replace +/ with -_ and strip padding)
          </label>
        )}
      </Card>

      <ErrorBox message={decodeError} />

      {output && (
        <Card>
          <div className="mb-3 flex justify-end"><CopyButton text={output} /></div>
          <TextArea readOnly rows={5} value={output} className="text-xs" />
        </Card>
      )}

      <Card>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Encode a file to Base64</h3>
        <FileDrop accept="*/*" onFiles={onFiles} hint="Any file type" />
        {fileResult && (
          <div className="mt-3">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>{formatBytes(fileResult.length)} encoded</span>
              <CopyButton text={fileResult} label="Copy full" className="!px-2 !py-1 !text-xs" />
            </div>
            <TextArea readOnly rows={3} value={fileResult.slice(0, 2000) + (fileResult.length > 2000 ? "…" : "")} className="text-xs" />
          </div>
        )}
      </Card>

      <ErrorBox message={error} />
    </div>
  );
}
