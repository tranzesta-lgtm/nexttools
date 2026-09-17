export type CategoryId = "image" | "pdf" | "text" | "generator" | "developer";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  icon: string;
}

export interface Tool {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  category: CategoryId;
  icon: string;
  keywords: string[];
  /** Slugs of tools shown as "next useful tool" suggestions */
  related: string[];
  /** Bullet points highlighting expert-level features, used on the tool page */
  features: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: "image",
    name: "Image Tools",
    tagline: "Compress, convert, resize and edit images — right in your browser.",
    icon: "🖼️",
  },
  {
    id: "pdf",
    name: "PDF Tools",
    tagline: "Merge, split, rotate and transform PDFs without uploading anywhere.",
    icon: "📄",
  },
  {
    id: "text",
    name: "Text Tools",
    tagline: "Count, convert, compare and generate text instantly.",
    icon: "✍️",
  },
  {
    id: "generator",
    name: "Generators",
    tagline: "QR codes, passwords and IDs — generated securely on your device.",
    icon: "⚡",
  },
  {
    id: "developer",
    name: "Developer Tools",
    tagline: "Format, encode, hash and convert — the daily dev toolkit.",
    icon: "🛠️",
  },
];

export const TOOLS: Tool[] = [
  // ─── IMAGE ───────────────────────────────────────────────
  {
    slug: "compress-image",
    name: "Compress Image",
    shortName: "Compressor",
    description:
      "Reduce JPG, PNG and WebP file size by up to 90% with live quality preview. Free, instant and 100% private — images never leave your device.",
    category: "image",
    icon: "🗜️",
    keywords: ["compress image", "image compressor", "reduce image size", "shrink photo"],
    related: ["resize-image", "crop-image", "convert-image"],
    features: [
      "Live side-by-side quality preview before you download",
      "Adjustable quality slider with instant size estimate",
      "Batch compress multiple images at once",
      "Works offline — your photos never leave your device",
    ],
  },
  {
    slug: "convert-image",
    name: "Convert Image",
    shortName: "Converter",
    description:
      "Convert images between PNG, JPG and WebP in one click. Batch conversion, transparent background handling, zero uploads.",
    category: "image",
    icon: "🔄",
    keywords: ["convert image", "png to jpg", "jpg to webp", "webp to png", "image converter"],
    related: ["compress-image", "resize-image", "image-to-base64"],
    features: [
      "PNG, JPG and WebP — every direction",
      "Batch convert entire folders of images",
      "Smart background fill when converting transparency to JPG",
      "Quality control for lossy formats",
    ],
  },
  {
    slug: "resize-image",
    name: "Resize Image",
    shortName: "Resizer",
    description:
      "Resize images to exact pixels or percentages with aspect-ratio lock and social media presets for Instagram, YouTube and more.",
    category: "image",
    icon: "📐",
    keywords: ["resize image", "image resizer", "change image size", "scale photo"],
    related: ["crop-image", "compress-image", "convert-image"],
    features: [
      "Exact pixel dimensions or percentage scaling",
      "One-click presets: Instagram, YouTube thumbnail, Twitter/X header",
      "Aspect-ratio lock so photos never distort",
      "High-quality resampling for crisp results",
    ],
  },
  {
    slug: "crop-image",
    name: "Crop Image",
    shortName: "Crop",
    description:
      "Crop images visually with drag handles and aspect-ratio presets for Instagram, stories, 16:9 and more. Precise, instant and 100% private.",
    category: "image",
    icon: "✂️",
    keywords: ["crop image", "image cropper", "crop photo online", "cut image", "crop picture"],
    related: ["resize-image", "compress-image", "flip-rotate-image"],
    features: [
      "Visual drag-to-crop with resizable corner handles",
      "Aspect-ratio presets: 1:1, 4:3, 16:9, 9:16 stories and free-form",
      "Live pixel dimensions and full original-resolution output",
      "Runs entirely in your browser — images never leave your device",
    ],
  },
  {
    slug: "remove-background",
    name: "Remove Background",
    shortName: "BG Remover",
    description:
      "Remove image backgrounds automatically with on-device AI. No signup, no watermark, no upload — professional cutouts in seconds.",
    category: "image",
    icon: "✂️",
    keywords: ["remove background", "background remover", "transparent background", "cut out image"],
    related: ["compress-image", "convert-image", "resize-image"],
    features: [
      "AI runs entirely in your browser — photos stay private",
      "Transparent PNG output, no watermarks ever",
      "Optional solid-color background replacement",
      "Free with no signup or usage limits",
    ],
  },
  {
    slug: "flip-rotate-image",
    name: "Flip & Rotate Image",
    shortName: "Flip / Rotate",
    description:
      "Rotate images by 90° steps or flip them horizontally and vertically. Lossless orientation fixes in one click.",
    category: "image",
    icon: "🔁",
    keywords: ["rotate image", "flip image", "mirror image", "rotate photo"],
    related: ["resize-image", "convert-image", "compress-image"],
    features: [
      "Rotate left/right in 90° steps",
      "Mirror horizontally or vertically",
      "Live preview before downloading",
      "Keeps original format and quality",
    ],
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    shortName: "Img → Base64",
    description:
      "Convert any image to a Base64 data URI for embedding in HTML, CSS or JSON. Includes ready-to-paste code snippets.",
    category: "image",
    icon: "🧬",
    keywords: ["image to base64", "base64 image", "data uri", "base64 encoder image"],
    related: ["base64-encode", "convert-image", "compress-image"],
    features: [
      "Instant data-URI output with one-click copy",
      "Ready-made HTML <img> and CSS background snippets",
      "Shows encoded size so you can keep pages fast",
      "Decode Base64 back to an image too",
    ],
  },

  // ─── PDF ─────────────────────────────────────────────────
  {
    slug: "sign-pdf",
    name: "Sign PDF",
    shortName: "Sign",
    description:
      "Add your signature to a PDF for free — draw it, type it or upload a photo, then drag it into place. No signup, no watermark, and your contract never leaves your device.",
    category: "pdf",
    icon: "🖋️",
    keywords: [
      "sign pdf",
      "pdf signature",
      "esign pdf",
      "electronic signature",
      "add signature to pdf",
      "sign document online",
    ],
    related: ["watermark-pdf", "compress-pdf", "merge-pdf"],
    features: [
      "Three ways to sign: draw by hand, type your name, or upload a photo of your signature",
      "Drag and resize the signature anywhere on any page — sign as many spots as you need",
      "Scanned signatures get their white paper background removed automatically",
      "Genuinely private: contracts and signatures are processed on your device, never uploaded",
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortName: "Compress",
    description:
      "Reduce PDF file size online for free. Pick a compression level and shrink heavy scans and photo PDFs in seconds — 100% private, no uploads.",
    category: "pdf",
    icon: "🗜️",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "pdf compressor", "make pdf smaller"],
    related: ["merge-pdf", "split-pdf", "pdf-to-images"],
    features: [
      "Three levels: best quality, balanced, or smallest file",
      "Big savings on scanned, photo-heavy and graphic PDFs",
      "Live before/after size comparison",
      "Runs entirely in your browser — PDFs never leave your device",
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    shortName: "Merge",
    description:
      "Combine multiple PDFs into one document. Drag to reorder files, then merge instantly — no upload, no file size limits.",
    category: "pdf",
    icon: "📚",
    keywords: ["merge pdf", "combine pdf", "join pdf", "pdf merger"],
    related: ["split-pdf", "compress-pdf", "sign-pdf"],
    features: [
      "Drag and drop to reorder files before merging",
      "No file size or page limits — it's your device doing the work",
      "Files are processed locally and never uploaded",
      "Preserves quality, links and fonts",
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    shortName: "Split",
    description:
      "Extract page ranges or split a PDF into separate files. Flexible range syntax like 1-3, 5, 8-10 with instant ZIP download.",
    category: "pdf",
    icon: "✂️",
    keywords: ["split pdf", "extract pdf pages", "pdf splitter", "separate pdf pages"],
    related: ["merge-pdf", "compress-pdf", "pdf-to-images"],
    features: [
      "Flexible ranges: 1-3, 5, 8-10 — exactly the pages you want",
      "Split every page into its own file in one click",
      "Multiple outputs download as a single ZIP",
      "100% private — PDFs never leave your browser",
    ],
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    shortName: "Rotate",
    description:
      "Rotate all pages or specific pages of a PDF by 90°, 180° or 270°. Fix scanned documents in seconds.",
    category: "pdf",
    icon: "🔃",
    keywords: ["rotate pdf", "rotate pdf pages", "fix pdf orientation"],
    related: ["merge-pdf", "split-pdf", "watermark-pdf"],
    features: [
      "Rotate the whole document or selected pages only",
      "90°, 180° and 270° rotation",
      "Perfect for fixing upside-down scans",
      "Lossless — page content is untouched",
    ],
  },
  {
    slug: "delete-pdf-pages",
    name: "Delete PDF Pages",
    shortName: "Delete Pages",
    description:
      "Remove unwanted pages from a PDF. Enter page numbers or ranges and download a clean document instantly.",
    category: "pdf",
    icon: "🗑️",
    keywords: ["delete pdf pages", "remove pdf pages", "pdf page remover"],
    related: ["split-pdf", "merge-pdf", "rotate-pdf"],
    features: [
      "Delete single pages or whole ranges like 2-5",
      "Shows remaining page count before you download",
      "No watermarks, no signup, no upload",
      "Original file stays untouched on your device",
    ],
  },
  {
    slug: "add-page-numbers",
    name: "Add Page Numbers to PDF",
    shortName: "Page Numbers",
    description:
      "Stamp page numbers onto a PDF with custom position, starting number and format — including 'Page X of Y'.",
    category: "pdf",
    icon: "🔢",
    keywords: ["add page numbers to pdf", "pdf page numbers", "number pdf pages"],
    related: ["sign-pdf", "watermark-pdf", "merge-pdf"],
    features: [
      "Six positions: top/bottom × left/center/right",
      "Formats: 1, Page 1, or Page 1 of N",
      "Custom starting number for document sections",
      "Adjustable font size",
    ],
  },
  {
    slug: "watermark-pdf",
    name: "Watermark PDF",
    shortName: "Watermark",
    description:
      "Add a text watermark to every page of a PDF. Control opacity, size, color and diagonal placement — all offline.",
    category: "pdf",
    icon: "💧",
    keywords: ["watermark pdf", "add watermark to pdf", "pdf watermark"],
    related: ["sign-pdf", "add-page-numbers", "merge-pdf"],
    features: [
      "Diagonal, centered or tiled watermark styles",
      "Full control of opacity, size and color",
      "Apply to every page in one click",
      "Documents never leave your device",
    ],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    shortName: "Img → PDF",
    description:
      "Convert JPG, PNG and WebP images into a single PDF. Reorder pages, choose page size and margins — free and private.",
    category: "pdf",
    icon: "🖼️",
    keywords: ["image to pdf", "jpg to pdf", "png to pdf", "photos to pdf"],
    related: ["pdf-to-images", "compress-pdf", "compress-image"],
    features: [
      "Combine many images into one PDF",
      "Drag to reorder pages before converting",
      "A4, US Letter or auto-fit page sizes",
      "Adjustable margins and orientation",
    ],
  },
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    shortName: "PDF → Img",
    description:
      "Convert PDF pages to high-resolution PNG or JPG images. Choose quality and pages, download all as ZIP.",
    category: "pdf",
    icon: "📸",
    keywords: ["pdf to image", "pdf to jpg", "pdf to png", "convert pdf to picture"],
    related: ["image-to-pdf", "split-pdf", "compress-image"],
    features: [
      "Up to 3× resolution rendering for crisp output",
      "PNG for quality or JPG for small files",
      "Convert all pages or a custom range",
      "Multi-page output bundled into a ZIP",
    ],
  },

  // ─── TEXT ────────────────────────────────────────────────
  {
    slug: "word-counter",
    name: "Word Counter",
    shortName: "Word Count",
    description:
      "Count words, characters, sentences and paragraphs in real time — with reading time, speaking time and keyword density.",
    category: "text",
    icon: "🔤",
    keywords: ["word counter", "character counter", "count words", "letter count"],
    related: ["case-converter", "text-diff", "lorem-ipsum"],
    features: [
      "Live counts for words, characters, sentences, paragraphs",
      "Reading time and speaking time estimates",
      "Top keyword density analysis for SEO writing",
      "Social media limit checkers (X, Instagram, SMS)",
    ],
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    shortName: "Case",
    description:
      "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case and kebab-case instantly.",
    category: "text",
    icon: "🔠",
    keywords: ["case converter", "uppercase to lowercase", "title case", "camelcase converter"],
    related: ["word-counter", "text-diff", "lorem-ipsum"],
    features: [
      "Seven cases including camelCase, snake_case, kebab-case",
      "Smart Title Case that keeps small words lowercase",
      "URL slug generation built in",
      "One-click copy of every result",
    ],
  },
  {
    slug: "text-diff",
    name: "Text Diff Checker",
    shortName: "Diff",
    description:
      "Compare two texts side by side and see every added, removed and changed line highlighted instantly.",
    category: "text",
    icon: "🆚",
    keywords: ["text diff", "compare text", "text compare", "difference checker"],
    related: ["word-counter", "case-converter", "json-formatter"],
    features: [
      "Line-by-line comparison with color highlighting",
      "Added, removed and unchanged lines at a glance",
      "Handles large documents smoothly",
      "Everything stays in your browser",
    ],
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    shortName: "Lorem Ipsum",
    description:
      "Generate placeholder text by paragraphs, sentences or words. Plain text or HTML output with one-click copy.",
    category: "text",
    icon: "📜",
    keywords: ["lorem ipsum", "placeholder text", "dummy text generator"],
    related: ["word-counter", "password-generator", "case-converter"],
    features: [
      "Generate by paragraphs, sentences or word count",
      "HTML mode with <p> tags for mockups",
      "Classic Lorem or start without 'Lorem ipsum dolor…'",
      "Instant copy to clipboard",
    ],
  },

  // ─── GENERATORS ──────────────────────────────────────────
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    shortName: "QR Code",
    description:
      "Create high-resolution QR codes for URLs, Wi-Fi, email and text. Custom colors, sizes and instant PNG/SVG download.",
    category: "generator",
    icon: "📱",
    keywords: ["qr code generator", "create qr code", "free qr code", "wifi qr code"],
    related: ["password-generator", "url-encoder", "uuid-generator"],
    features: [
      "URL, plain text, Wi-Fi login and email modes",
      "Custom foreground and background colors",
      "High-res PNG (up to 1000px) and crisp SVG export",
      "Adjustable error-correction for logo overlays",
    ],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    shortName: "Password",
    description:
      "Generate cryptographically secure passwords with full control over length and character sets, plus a live strength meter.",
    category: "generator",
    icon: "🔐",
    keywords: ["password generator", "strong password", "random password", "secure password"],
    related: ["uuid-generator", "hash-generator", "qr-code-generator"],
    features: [
      "True crypto-grade randomness (Web Crypto API)",
      "Length up to 128 with full character-set control",
      "Exclude look-alike characters (0/O, 1/l) option",
      "Entropy-based strength meter and crack-time estimate",
    ],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    shortName: "UUID",
    description:
      "Generate RFC 4122 version-4 UUIDs in bulk. Uppercase, hyphen-free and quoted formats with one-click copy.",
    category: "generator",
    icon: "🆔",
    keywords: ["uuid generator", "guid generator", "random uuid", "uuid v4"],
    related: ["password-generator", "hash-generator", "json-formatter"],
    features: [
      "Bulk generation — up to 500 at once",
      "Uppercase, no-hyphens and quoted output options",
      "Cryptographically secure randomness",
      "Copy one or copy all instantly",
    ],
  },

  // ─── DEVELOPER ───────────────────────────────────────────
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    shortName: "JSON",
    description:
      "Format, validate and minify JSON with precise error locations, adjustable indentation and one-click copy.",
    category: "developer",
    icon: "{ }",
    keywords: ["json formatter", "json validator", "json beautifier", "minify json"],
    related: ["base64-encode", "url-encoder", "text-diff"],
    features: [
      "Beautify with 2 or 4 spaces, or tabs",
      "Minify for production payloads",
      "Validation with exact line/column error messages",
      "Key sorting and size statistics",
    ],
  },
  {
    slug: "base64-encode",
    name: "Base64 Encode / Decode",
    shortName: "Base64",
    description:
      "Encode text to Base64 or decode it back — with full Unicode support and URL-safe mode. Works with files too.",
    category: "developer",
    icon: "🔣",
    keywords: ["base64 encode", "base64 decode", "base64 converter"],
    related: ["image-to-base64", "url-encoder", "hash-generator"],
    features: [
      "Live encode and decode as you type",
      "Full Unicode and emoji support",
      "URL-safe Base64 variant",
      "Encode any file to Base64",
    ],
  },
  {
    slug: "url-encoder",
    name: "URL Encoder / Decoder",
    shortName: "URL Encode",
    description:
      "Encode and decode URLs and query strings instantly, with component vs full-URL modes and a query-string inspector.",
    category: "developer",
    icon: "🔗",
    keywords: ["url encoder", "url decoder", "percent encoding", "encode url online"],
    related: ["base64-encode", "json-formatter", "qr-code-generator"],
    features: [
      "encodeURIComponent and encodeURI modes explained",
      "Live two-way conversion",
      "Query-string parameter inspector",
      "Handles Unicode and special characters correctly",
    ],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    shortName: "Hash",
    description:
      "Generate SHA-256, SHA-1, SHA-384 and SHA-512 hashes from text or files — computed locally with the Web Crypto API.",
    category: "developer",
    icon: "#️⃣",
    keywords: ["hash generator", "sha256 generator", "checksum calculator", "file hash"],
    related: ["password-generator", "base64-encode", "uuid-generator"],
    features: [
      "SHA-256, SHA-1, SHA-384 and SHA-512 at once",
      "Hash files of any size for checksum verification",
      "Uppercase/lowercase output toggle",
      "Nothing is uploaded — hashing happens on-device",
    ],
  },
  {
    slug: "color-converter",
    name: "Color Converter",
    shortName: "Color",
    description:
      "Convert colors between HEX, RGB and HSL with a live picker, shade scale and contrast checker for accessibility.",
    category: "developer",
    icon: "🎨",
    keywords: ["color converter", "hex to rgb", "rgb to hsl", "color picker online"],
    related: ["qr-code-generator", "convert-image", "json-formatter"],
    features: [
      "HEX ⇄ RGB ⇄ HSL live conversion",
      "Visual picker with instant code output",
      "Auto-generated tint and shade scale",
      "WCAG contrast checker for text accessibility",
    ],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    shortName: "Units",
    description:
      "Convert length, weight, temperature, data size, speed and area instantly with precise results as you type.",
    category: "developer",
    icon: "📏",
    keywords: ["unit converter", "convert units", "kg to lbs", "cm to inches", "celsius to fahrenheit"],
    related: ["color-converter", "word-counter", "json-formatter"],
    features: [
      "Six categories: length, weight, temperature, data, speed, area",
      "Live conversion as you type — both directions",
      "Sensible precision without floating-point noise",
      "Common conversions table for quick reference",
    ],
  },
];

export const toolsByCategory = (cat: CategoryId): Tool[] =>
  TOOLS.filter((t) => t.category === cat);

export const getTool = (slug: string): Tool | undefined =>
  TOOLS.find((t) => t.slug === slug);

export const getRelated = (tool: Tool): Tool[] =>
  tool.related.map((s) => getTool(s)).filter((t): t is Tool => Boolean(t));

export const SITE_NAME = "NextTools";
export const SITE_TAGLINE = "Every tool you need. Free, instant, 100% private.";
export const SITE_URL = "https://nexttools.vercel.app";
