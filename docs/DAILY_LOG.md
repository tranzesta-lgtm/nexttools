# NextTools — Daily Build Log

A running record of the daily research-and-build routine leading up to the **1 July 2026** launch.
All work lands on the `dev` branch; `main` stays stable for production.

---

## 2026-09-17 — Sign PDF

**Researched:** Surveyed the 2026 landscape of online tool suites (iLovePDF, Smallpdf, TinyWow, PDF24, Adobe Acrobat online, pdfFiller, DigiSigner). Smallpdf and iLovePDF remain the two reference points everyone compares against, and **Sign PDF / eSign** is a headline tool on every single one of them — iLovePDF, Smallpdf, PDF24, Adobe, Canva, BoldSign and pdfFiller all run a dedicated "sign PDF online free" landing page, which makes it one of the most contested high-intent queries in the category. Cross-checking iLovePDF's full tool list against NextTools left four real gaps: Sign PDF, Organize/reorder pages, Protect/Unlock PDF, and the Office conversions. Protect/Unlock needs PDF encryption (pdf-lib can't) and Office conversions can't be done honestly client-side, so **Sign PDF** was the clear highest-value increment — top-tier demand, fully feasible in-browser, and the tool where "never uploaded" is worth the most to a user, since the alternative is emailing a contract to a stranger's server.

**Shipped:** New **Sign PDF** tool (`sign-pdf`).
- Three ways to make a signature, matching what the leaders offer: **draw** on a pointer/touch signature pad (mouse, trackpad or finger, black or blue ink), **type** your name in one of three script/italic styles with a live preview, or **upload** a photo/scan.
- Uploaded signatures get their white paper background knocked out automatically (togglable), so a phone photo of a signature on paper drops onto the page cleanly.
- Every signature is auto-trimmed to its ink bounding box, so there is no invisible padding pushing it out of alignment.
- Page-by-page preview rendered with pdf.js; signatures are **dragged into position and resized by a corner handle**, with a ✕ to remove. Place as many as you need, on as many pages as you need — placements are stored as page-relative fractions, so they survive page changes and window resizes.
- Stamped into the real PDF with pdf-lib (`embedPng` once, reused across placements), so text and vectors elsewhere in the document stay untouched — this is not a re-rasterised copy.
- **Handles rotated pages correctly.** Scanned contracts very often carry a `/Rotate` flag, so the viewer coordinates the user drags in are mapped back into each page's own unrotated space for all four rotations (0/90/180/270), with the signature counter-rotated so it still reads upright.
- 100% client-side; no new dependencies (pdfjs + pdf-lib were already in the bundle). Output named `*-signed.pdf`.
- Cross-linked: added to merge-pdf / watermark-pdf / add-page-numbers "What's next?" lists, and links out to watermark / compress / merge.

**Files:** `src/components/tools/SignPdf.tsx` (new), registered in `ToolRenderer.tsx`, entry added to `src/lib/tools.ts`, related lists updated on merge-pdf / watermark-pdf / add-page-numbers.

**Verification:** `npm run build` passes cleanly — 36 routes, `/sign-pdf` statically generated. The rotation math was additionally checked end-to-end with a throwaway Node harness: stamp a placement on pages rotated 0/90/180/270, re-open the result with pdf.js, and compare where the image actually lands in viewer coordinates (pdf.js applies the rotation itself, so it's an independent check). All four rotations matched the intended rectangle to sub-point precision and the image's own top-left corner landed at the box's top-left, ruling out a 180° flip. Note the interactive UI itself was not click-tested in a browser: dev servers can't be launched from an unattended scheduled run.

**Tool count: 30** (was 29).

---

## 2026-06-26 — Compress PDF

**Researched:** Fresh survey of the leading PDF suites (Smallpdf, iLovePDF, Adobe Acrobat online). "Compress PDF" / "reduce PDF size" is one of the single highest-volume online-tool searches and is a headline tool on every major platform — Smallpdf offers Basic/Strong levels, iLovePDF "same quality, less size". NextTools already had 8 PDF tools (merge, split, rotate, delete, page numbers, watermark, image↔PDF) but **no compressor** — the biggest remaining gap in the PDF cluster.

**Shipped:** New **Compress PDF** tool (`compress-pdf`).
- Renders every page with pdf.js, re-encodes it as an optimized JPEG, then rebuilds a fresh PDF with pdf-lib at the original page dimensions (PDF points preserved, so physical size is unchanged).
- Three compression levels mirroring the market leaders: *Less compression / best quality* (2× scale, q0.82), *Recommended / balanced* (1.5×, q0.65), *Strong / smallest* (1×, q0.5).
- Live before/after size comparison with a "% smaller" stat; honest amber notice that pages become images (text no longer selectable) — ideal for scans and photo/graphic PDFs — plus graceful handling when an already-optimized PDF can't shrink.
- White page matte so transparent regions don't render black; per-page canvas teardown to keep memory flat on large documents.
- 100% client-side (pdfjs + pdf-lib already in the bundle — no new dependencies). Output named `*-compressed.pdf`.
- Cross-linked: appears in merge / split / image-to-pdf "What's next?" lists and links out to merge / split / pdf-to-images.

**Files:** `src/components/tools/CompressPdf.tsx` (new), registered in `ToolRenderer.tsx`, entry added to `src/lib/tools.ts`, related lists updated on merge-pdf / split-pdf / image-to-pdf.

**Verification:** `npm run build` passes — 35 routes, `/compress-pdf` statically generated.

**Tool count: 29** (was 28).

---

## 2026-06-14 — Crop Image

**Researched:** Surveyed flagship tools across ilovepdf, PDF24, Adobe Acrobat online, FreeConvert and Wondershare. "Crop" is a headline feature on every major platform and "crop image online" is a very high-volume search term. NextTools had compress/convert/resize/flip but **no crop** — the biggest gap in the image cluster.

**Shipped:** New **Crop Image** tool (`crop-image`).
- Visual drag-to-crop overlay with four resizable corner handles and a dimmed mask outside the selection.
- Aspect-ratio presets: Free, 1:1, 4:3, 3:4, 16:9, 9:16 (story) — ratio-locked resizing.
- Live crop dimensions (in real output pixels) and full original-resolution export.
- 100% client-side via Canvas; keeps original format (JPEG gets a white matte + 0.92 quality, otherwise PNG). Output named `*-cropped`.
- Responsive: selection rescales if the viewport/image display size changes.
- Cross-linked both ways with resize / compress / flip-rotate to feed the image-cluster SEO.

**Files:** `src/components/tools/CropImage.tsx` (new), registered in `ToolRenderer.tsx`, entry added to `src/lib/tools.ts`, related lists updated on compress/resize.

**Verification:** `npm run build` passes — 34 routes, `/crop-image` statically generated.

**Tool count: 28** (was 27).
