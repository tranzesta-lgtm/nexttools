"use client";

import { useState } from "react";
import { Button, Card, Label, Select, TextArea, CopyButton } from "@/components/ui";

export default function UrlEncoder() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [variant, setVariant] = useState<"component" | "full">("component");
  const [input, setInput] = useState("");
  const [inspectUrl, setInspectUrl] = useState("");

  let output = "";
  try {
    if (input) {
      if (mode === "encode") {
        output = variant === "component" ? encodeURIComponent(input) : encodeURI(input);
      } else {
        output = variant === "component" ? decodeURIComponent(input) : decodeURI(input);
      }
    }
  } catch {
    output = "⚠ Could not process — malformed input";
  }

  let params: [string, string][] = [];
  let urlError = "";
  if (inspectUrl.trim()) {
    try {
      const u = new URL(inspectUrl);
      params = [...u.searchParams.entries()];
    } catch {
      urlError = "Not a valid absolute URL (include https://)";
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button variant={mode === "encode" ? "primary" : "secondary"} onClick={() => setMode("encode")}>Encode</Button>
        <Button variant={mode === "decode" ? "primary" : "secondary"} onClick={() => setMode("decode")}>Decode</Button>
      </div>

      <Card>
        <Label>Mode</Label>
        <Select value={variant} onChange={(e) => setVariant(e.target.value as typeof variant)}>
          <option value="component">Component — encodeURIComponent (for query values)</option>
          <option value="full">Full URL — encodeURI (keeps :/?&amp;= intact)</option>
        </Select>
        <div className="mt-4">
          <TextArea rows={3} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? "Text or URL to encode…" : "Encoded text to decode…"} />
        </div>
        {output && (
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <Label>Result</Label>
              <CopyButton text={output} className="!px-2 !py-1 !text-xs" />
            </div>
            <TextArea readOnly rows={3} value={output} className="text-xs" />
          </div>
        )}
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Query string inspector</h3>
        <TextArea rows={2} value={inspectUrl} onChange={(e) => setInspectUrl(e.target.value)} placeholder="https://example.com/page?name=John+Doe&id=42" className="text-xs" />
        {urlError && <p className="mt-2 text-xs text-rose-600">{urlError}</p>}
        {params.length > 0 && (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-2">Parameter</th>
                <th className="pb-2">Decoded value</th>
              </tr>
            </thead>
            <tbody>
              {params.map(([k, v], i) => (
                <tr key={i} className="border-t border-slate-100">
                  <td className="py-1.5 pr-4 font-mono font-medium text-brand-700">{k}</td>
                  <td className="py-1.5 font-mono text-slate-700">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
