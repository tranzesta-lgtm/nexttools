"use client";

import { useMemo, useState } from "react";
import { Card, TextArea, Stat } from "@/components/ui";

const STOPWORDS = new Set([
  "the", "and", "for", "that", "this", "with", "are", "was", "but", "not",
  "you", "your", "all", "can", "has", "have", "from", "they", "will", "would",
]);

function readingTime(words: number, wpm: number): string {
  if (words === 0) return "0 min";
  const mins = words / wpm;
  return mins < 1 ? "< 1 min" : `${Math.round(mins)} min`;
}

function Limit({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = Math.min((used / max) * 100, 100);
  const over = used > max;
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className={over ? "font-bold text-rose-600" : "text-slate-500"}>{used}/{max}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${over ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/) : [];
    const sentences = trimmed ? trimmed.split(/[.!?]+(?:\s|$)/).filter(Boolean).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;

    const freq = new Map<string, number>();
    for (const w of words) {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (clean.length >= 3 && !STOPWORDS.has(clean)) freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

    return {
      words: words.length,
      chars: text.length,
      charsNoSpace: text.replace(/\s/g, "").length,
      sentences,
      paragraphs,
      top,
    };
  }, [text]);

  return (
    <div className="space-y-5">
      <TextArea
        autoFocus
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or paste your text here…"
        className="font-sans"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Words" value={stats.words} accent />
        <Stat label="Characters" value={stats.chars} />
        <Stat label="No spaces" value={stats.charsNoSpace} />
        <Stat label="Sentences" value={stats.sentences} />
        <Stat label="Paragraphs" value={stats.paragraphs} />
        <Stat label="Reading time" value={readingTime(stats.words, 225)} />
        <Stat label="Speaking time" value={readingTime(stats.words, 130)} />
        <Stat label="Avg word len" value={stats.words ? (stats.charsNoSpace / stats.words).toFixed(1) : "0"} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-sm font-bold text-slate-800">Keyword density</h3>
          {stats.top.length === 0 ? (
            <p className="text-sm text-slate-400">Type something to see your top keywords.</p>
          ) : (
            <ul className="space-y-1.5">
              {stats.top.map(([word, count]) => (
                <li key={word} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{word}</span>
                  <span className="text-slate-500">{count}× · {((count / stats.words) * 100).toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h3 className="mb-3 text-sm font-bold text-slate-800">Platform limits</h3>
          <div className="space-y-3">
            <Limit label="X / Twitter post" used={stats.chars} max={280} />
            <Limit label="Instagram caption" used={stats.chars} max={2200} />
            <Limit label="SMS message" used={stats.chars} max={160} />
            <Limit label="Meta title (SEO)" used={stats.chars} max={60} />
          </div>
        </Card>
      </div>
    </div>
  );
}
