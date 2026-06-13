# NextTools — Daily Build Log

A running record of the daily research-and-build routine leading up to the **1 July 2026** launch.
All work lands on the `dev` branch; `main` stays stable for production.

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
