import Link from "next/link";
import { CATEGORIES, TOOLS, toolsByCategory, SITE_TAGLINE } from "@/lib/tools";
import ToolSearch from "@/components/ToolSearch";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-16 text-center sm:py-24">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Every tool you need.{" "}
          <span className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">
            Free, instant, private.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          {TOOLS.length} professional tools for images, PDFs, text and code.
          Everything runs in your browser — no uploads, no signups, no limits.
        </p>
        <div className="mx-auto mt-8 max-w-xl">
          <ToolSearch />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500">
          <span className="rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200">
            🔒 Files never leave your device
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200">
            ⚡ Instant — no waiting for servers
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200">
            ♾️ No file size limits
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200">
            🚫 No watermarks, ever
          </span>
        </div>
      </section>

      {/* Categories */}
      {CATEGORIES.map((cat) => (
        <section key={cat.id} id={cat.id} className="scroll-mt-24 pb-14">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {cat.icon} {cat.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{cat.tagline}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {toolsByCategory(cat.id).map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-xl">
                    {tool.icon}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Free
                  </span>
                </div>
                <h3 className="mt-3 font-bold text-slate-900 group-hover:text-brand-700">
                  {tool.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                  {tool.description}
                </p>
                <span className="mt-3 inline-block text-sm font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100">
                  Use tool →
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* Trust section */}
      <section className="mb-20 rounded-3xl bg-gradient-to-br from-brand-600 to-violet-700 px-8 py-12 text-center text-white">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Why is everything free with no limits?
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-brand-100">
          Because your device does the work. Unlike other tool sites that
          upload your files to expensive servers, {""}
          <strong className="text-white">
            NextTools processes everything locally in your browser
          </strong>
          . That means total privacy, instant results, and zero cost — for you
          and for us.
        </p>
      </section>
    </div>
  );
}
