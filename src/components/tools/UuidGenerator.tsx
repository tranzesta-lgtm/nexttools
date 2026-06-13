"use client";

import { useState } from "react";
import { Button, Card, Label, TextInput, TextArea, CopyButton, Stat } from "@/components/ui";

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [quoted, setQuoted] = useState(false);
  const [list, setList] = useState<string[]>([]);

  function generate() {
    const n = Math.max(1, Math.min(count, 500));
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      let id = crypto.randomUUID();
      if (noHyphens) id = id.replace(/-/g, "");
      if (upper) id = id.toUpperCase();
      if (quoted) id = `"${id}"`;
      out.push(id);
    }
    setList(out);
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>How many (1–500)</Label>
            <TextInput type="number" min={1} max={500} value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} />
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} className="accent-brand-600" />
              Uppercase
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={noHyphens} onChange={(e) => setNoHyphens(e.target.checked)} className="accent-brand-600" />
              Remove hyphens
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={quoted} onChange={(e) => setQuoted(e.target.checked)} className="accent-brand-600" />
              Wrap in quotes
            </label>
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={generate}>🆔 Generate UUIDs</Button>
        </div>
      </Card>

      {list.length > 0 && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <Stat label="Generated" value={list.length} accent />
            <CopyButton text={list.join("\n")} label="Copy all" />
          </div>
          <TextArea readOnly rows={Math.min(list.length, 12)} value={list.join("\n")} className="text-xs" />
        </Card>
      )}
    </div>
  );
}
