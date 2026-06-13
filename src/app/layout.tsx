import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE, SITE_URL, CATEGORIES } from "@/lib/tools";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Free online tools for images, PDFs, text and developers. Compress, convert, merge and generate — everything runs in your browser, so your files stay private.",
  keywords: ["free online tools", "pdf tools", "image tools", "text tools"],
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-lg font-bold text-white shadow-sm">
                N
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Next<span className="text-brand-600">Tools</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  href={`/#${c.id}`}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:block">
              🔒 100% private — no uploads
            </span>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
              <div className="max-w-sm">
                <div className="text-lg font-extrabold text-slate-900">
                  Next<span className="text-brand-600">Tools</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {SITE_TAGLINE} Every tool runs directly in your browser —
                  your files are never uploaded to any server.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-12 gap-y-2 sm:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.id}
                    href={`/#${c.id}`}
                    className="text-sm text-slate-600 hover:text-brand-600"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
            <p className="mt-8 text-xs text-slate-400">
              © {new Date().getFullYear()} {SITE_NAME}. All tools are free to
              use.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
