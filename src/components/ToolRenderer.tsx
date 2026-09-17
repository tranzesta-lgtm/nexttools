"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => (
  <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
    <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
  </div>
);

const REGISTRY: Record<string, ComponentType> = {
  "compress-image": dynamic(() => import("./tools/CompressImage"), { ssr: false, loading }),
  "convert-image": dynamic(() => import("./tools/ConvertImage"), { ssr: false, loading }),
  "resize-image": dynamic(() => import("./tools/ResizeImage"), { ssr: false, loading }),
  "crop-image": dynamic(() => import("./tools/CropImage"), { ssr: false, loading }),
  "remove-background": dynamic(() => import("./tools/RemoveBackground"), { ssr: false, loading }),
  "flip-rotate-image": dynamic(() => import("./tools/FlipRotateImage"), { ssr: false, loading }),
  "image-to-base64": dynamic(() => import("./tools/ImageToBase64"), { ssr: false, loading }),
  "sign-pdf": dynamic(() => import("./tools/SignPdf"), { ssr: false, loading }),
  "compress-pdf": dynamic(() => import("./tools/CompressPdf"), { ssr: false, loading }),
  "merge-pdf": dynamic(() => import("./tools/MergePdf"), { ssr: false, loading }),
  "split-pdf": dynamic(() => import("./tools/SplitPdf"), { ssr: false, loading }),
  "rotate-pdf": dynamic(() => import("./tools/RotatePdf"), { ssr: false, loading }),
  "delete-pdf-pages": dynamic(() => import("./tools/DeletePdfPages"), { ssr: false, loading }),
  "add-page-numbers": dynamic(() => import("./tools/AddPageNumbers"), { ssr: false, loading }),
  "watermark-pdf": dynamic(() => import("./tools/WatermarkPdf"), { ssr: false, loading }),
  "image-to-pdf": dynamic(() => import("./tools/ImageToPdf"), { ssr: false, loading }),
  "pdf-to-images": dynamic(() => import("./tools/PdfToImages"), { ssr: false, loading }),
  "word-counter": dynamic(() => import("./tools/WordCounter"), { ssr: false, loading }),
  "case-converter": dynamic(() => import("./tools/CaseConverter"), { ssr: false, loading }),
  "text-diff": dynamic(() => import("./tools/TextDiff"), { ssr: false, loading }),
  "lorem-ipsum": dynamic(() => import("./tools/LoremIpsum"), { ssr: false, loading }),
  "qr-code-generator": dynamic(() => import("./tools/QrCodeGenerator"), { ssr: false, loading }),
  "password-generator": dynamic(() => import("./tools/PasswordGenerator"), { ssr: false, loading }),
  "uuid-generator": dynamic(() => import("./tools/UuidGenerator"), { ssr: false, loading }),
  "json-formatter": dynamic(() => import("./tools/JsonFormatter"), { ssr: false, loading }),
  "base64-encode": dynamic(() => import("./tools/Base64Encode"), { ssr: false, loading }),
  "url-encoder": dynamic(() => import("./tools/UrlEncoder"), { ssr: false, loading }),
  "hash-generator": dynamic(() => import("./tools/HashGenerator"), { ssr: false, loading }),
  "color-converter": dynamic(() => import("./tools/ColorConverter"), { ssr: false, loading }),
  "unit-converter": dynamic(() => import("./tools/UnitConverter"), { ssr: false, loading }),
};

export default function ToolRenderer({ slug }: { slug: string }) {
  const Tool = REGISTRY[slug];
  if (!Tool) return null;
  return <Tool />;
}
