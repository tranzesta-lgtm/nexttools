# NextTools

An all-in-one online tools platform — 27 professional tools for images, PDFs, text, generators and developers. **Every tool runs 100% in the browser**, so files are never uploaded, there are no server costs, and it scales infinitely on Vercel's free tier.

## The tools (27)

| Category | Tools |
|----------|-------|
| **Image** | Compress, Convert (PNG/JPG/WebP), Resize, Remove Background (AI), Flip & Rotate, Image→Base64 |
| **PDF** | Merge, Split, Rotate, Delete Pages, Add Page Numbers, Watermark, Image→PDF, PDF→Images |
| **Text** | Word Counter, Case Converter, Text Diff, Lorem Ipsum |
| **Generators** | QR Code, Password, UUID |
| **Developer** | JSON Formatter, Base64, URL Encoder, Hash (SHA), Color Converter, Unit Converter |

## Architecture highlights

- **Next.js 15 (App Router)** with full static generation — every tool page is prerendered HTML for instant loads and perfect SEO.
- **Client-side processing** via Canvas, Web Crypto, `pdf-lib`, `pdfjs-dist`, `@imgly/background-removal`, `qrcode`, `jszip`. Heavy libraries are code-split and lazy-loaded per tool.
- **Built-in SEO**: per-tool meta tags & keywords, `sitemap.xml`, `robots.txt`, JSON-LD `WebApplication` schema, semantic breadcrumbs.
- **Cross-linking growth engine**: every tool shows 3 hand-picked "What's next?" related tools (`related` field in `src/lib/tools.ts`) to maximize session depth and internal link equity.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Framework preset auto-detects **Next.js** — no config needed. Click **Deploy**.
4. (Optional) Add your custom domain in the Vercel project's **Domains** tab.

Or deploy from the CLI:

```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

## Adding a new tool (the scaling playbook)

1. Add an entry to the `TOOLS` array in `src/lib/tools.ts` (slug, name, description, keywords, `related`, `features`).
2. Create the component in `src/components/tools/YourTool.tsx` (`"use client"`, default export).
3. Register it in `src/components/ToolRenderer.tsx`.

The page, SEO metadata, sitemap entry, and related-tool links are all generated automatically from the registry.

## Customising the brand

Edit `SITE_NAME`, `SITE_TAGLINE`, `SITE_URL` in `src/lib/tools.ts`, and the brand color scale in `src/app/globals.css`.
