"use client";

import { useMemo, useState } from "react";
import { Card, TextArea, CopyButton } from "@/components/ui";

const SMALL = new Set(["a", "an", "the", "of", "in", "on", "at", "to", "for", "and", "or", "but", "nor", "by", "as"]);

function words(s: string): string[] {
  return s.match(/[A-Za-z0-9]+/g) ?? [];
}

const transforms: { label: string; fn: (s: string) => string }[] = [
  { label: "UPPERCASE", fn: (s) => s.toUpperCase() },
  { label: "lowercase", fn: (s) => s.toLowerCase() },
  {
    label: "Title Case",
    fn: (s) =>
      s.toLowerCase().replace(/\b\w[\w']*\b/g, (w, i, full: string) => {
        const isEdge = i === 0 || i + w.length === full.length;
        if (!isEdge && SMALL.has(w)) return w;
        return w.charAt(0).toUpperCase() + w.slice(1);
      }),
  },
  {
    label: "Sentence case",
    fn: (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()),
  },
  {
    label: "camelCase",
    fn: (s) => words(s).map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(""),
  },
  {
    label: "PascalCase",
    fn: (s) => words(s).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(""),
  },
  { label: "snake_case", fn: (s) => words(s).map((w) => w.toLowerCase()).join("_") },
  { label: "kebab-case / slug", fn: (s) => words(s).map((w) => w.toLowerCase()).join("-") },
];

export default function CaseConverter() {
  const [text, setText] = useState("");
  const results = useMemo(() => transforms.map((t) => ({ label: t.label, value: text ? t.fn(text) : "" })), [text]);

  return (
    <div className="space-y-5">
      <TextArea
        autoFocus
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text…"
        className="font-sans"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {results.map((r) => (
          <Card key={r.label}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{r.label}</span>
              <CopyButton text={r.value} className="!px-2 !py-1 !text-xs" />
            </div>
            <p className="line-clamp-3 break-words text-sm text-slate-800">{r.value || <span className="text-slate-300">…</span>}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
