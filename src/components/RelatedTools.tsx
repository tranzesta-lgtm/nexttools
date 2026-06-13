import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { getRelated } from "@/lib/tools";

export default function RelatedTools({ tool }: { tool: Tool }) {
  const related = getRelated(tool);
  if (related.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="text-lg font-bold text-slate-900">
        What's next? Keep going with these tools
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {related.map((t) => (
          <Link
            key={t.slug}
            href={`/${t.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
          >
            <div className="text-2xl">{t.icon}</div>
            <div className="mt-2 font-semibold text-slate-900 group-hover:text-brand-700">
              {t.name}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {t.description}
            </p>
            <span className="mt-2 inline-block text-xs font-semibold text-brand-600">
              Open tool →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
