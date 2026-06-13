import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS, getTool, CATEGORIES, SITE_URL } from "@/lib/tools";
import RelatedTools from "@/components/RelatedTools";
import ToolRenderer from "@/components/ToolRenderer";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return {
    title: `${tool.name} — Free & Private`,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: `${SITE_URL}/${tool.slug}` },
    openGraph: {
      title: `${tool.name} | NextTools`,
      description: tool.description,
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const category = CATEGORIES.find((c) => c.id === tool.category)!;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: `${SITE_URL}/${tool.slug}`,
    description: tool.description,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-brand-600">
          Home
        </Link>
        <span>/</span>
        <Link href={`/#${category.id}`} className="hover:text-brand-600">
          {category.name}
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-700">{tool.name}</span>
      </nav>

      <div className="mb-8 text-center">
        <span className="text-4xl">{tool.icon}</span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {tool.name}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          {tool.description}
        </p>
      </div>

      <ToolRenderer slug={tool.slug} />

      <section className="mt-12 grid gap-3 sm:grid-cols-2">
        {tool.features.map((f) => (
          <div
            key={f}
            className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <span className="mt-0.5 text-emerald-500">✔</span>
            <span className="text-sm text-slate-700">{f}</span>
          </div>
        ))}
      </section>

      <RelatedTools tool={tool} />
    </div>
  );
}
