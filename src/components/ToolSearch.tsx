"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TOOLS } from "@/lib/tools";

export default function ToolSearch() {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.keywords.some((k) => k.includes(term))
    ).slice(0, 6);
  }, [q]);

  return (
    <div className="relative">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`Search ${TOOLS.length} tools… e.g. "compress", "merge pdf", "qr"`}
        className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-4 text-base shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
      />
      {results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
          {results.map((t) => (
            <Link
              key={t.slug}
              href={`/${t.slug}`}
              className="flex items-center gap-3 px-4 py-3 transition hover:bg-brand-50"
            >
              <span className="text-xl">{t.icon}</span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">
                  {t.name}
                </span>
                <span className="block truncate text-xs text-slate-500">
                  {t.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
