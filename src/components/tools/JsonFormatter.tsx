"use client";

import { useState } from "react";
import { Button, Card, Select, TextArea, CopyButton, ErrorBox, Stat } from "@/components/ui";
import { formatBytes } from "@/lib/utils";

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortKeys((value as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return value;
}

function stats(value: unknown): { keys: number; depth: number } {
  let keys = 0;
  let depth = 0;
  const walk = (v: unknown, d: number) => {
    depth = Math.max(depth, d);
    if (Array.isArray(v)) v.forEach((x) => walk(x, d + 1));
    else if (v && typeof v === "object") {
      const obj = v as Record<string, unknown>;
      keys += Object.keys(obj).length;
      Object.values(obj).forEach((x) => walk(x, d + 1));
    }
  };
  walk(value, 0);
  return { keys, depth };
}

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState("2");
  const [sort, setSort] = useState(false);
  const [meta, setMeta] = useState<{ keys: number; depth: number } | null>(null);

  function process(minify: boolean) {
    setError("");
    setOutput("");
    setMeta(null);
    if (!input.trim()) return;
    try {
      let parsed: unknown = JSON.parse(input);
      if (sort) parsed = sortKeys(parsed);
      const space = minify ? 0 : indent === "tab" ? "\t" : Number(indent);
      setOutput(JSON.stringify(parsed, null, space));
      setMeta(stats(parsed));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Invalid JSON";
      const posMatch = msg.match(/position (\d+)/);
      if (posMatch) {
        const pos = Number(posMatch[1]);
        const before = input.slice(0, pos);
        const line = before.split("\n").length;
        const col = pos - before.lastIndexOf("\n");
        setError(`${msg} (line ${line}, column ${col})`);
      } else {
        setError(msg);
      }
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Button onClick={() => process(false)}>Beautify</Button>
          <Button variant="secondary" onClick={() => process(true)}>Minify</Button>
          <Select value={indent} onChange={(e) => setIndent(e.target.value)} className="!w-auto">
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </Select>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={sort} onChange={(e) => setSort(e.target.checked)} className="accent-brand-600" />
            Sort keys A–Z
          </label>
        </div>
        <TextArea rows={8} value={input} onChange={(e) => setInput(e.target.value)} placeholder='{"paste":"your JSON here"}' />
      </Card>

      <ErrorBox message={error} />

      {output && (
        <>
          {meta && (
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Total keys" value={meta.keys} accent />
              <Stat label="Max depth" value={meta.depth} />
              <Stat label="Size" value={formatBytes(output.length)} />
            </div>
          )}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">✓ Valid JSON</span>
              <CopyButton text={output} />
            </div>
            <TextArea readOnly rows={12} value={output} className="text-xs" />
          </Card>
        </>
      )}
    </div>
  );
}
