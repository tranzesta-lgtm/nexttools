"use client";

import { useState } from "react";
import { Card, Label, TextInput, CopyButton } from "@/components/ui";

type RGB = { r: number; g: number; b: number };

function hexToRgb(hex: string): RGB | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex({ r, g, b }: RGB): string {
  return "#" + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
}
function rgbToHsl({ r, g, b }: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) return { r: l * 255, g: l * 255, b: l * 255 };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return { r: f(h + 1 / 3) * 255, g: f(h) * 255, b: f(h - 1 / 3) * 255 };
}
function luminance({ r, g, b }: RGB) {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
function contrast(c1: RGB, c2: RGB) {
  const l1 = luminance(c1), l2 = luminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export default function ColorConverter() {
  const [rgb, setRgb] = useState<RGB>({ r: 99, g: 102, b: 241 });
  const hsl = rgbToHsl(rgb);
  const hex = rgbToHex(rgb);

  const shades = Array.from({ length: 11 }, (_, i) => {
    const l = 95 - i * 8.5;
    return rgbToHex(hslToRgb(hsl.h, hsl.s, l));
  });

  const cWhite = contrast(rgb, { r: 255, g: 255, b: 255 });
  const cBlack = contrast(rgb, { r: 0, g: 0, b: 0 });

  function Badge({ pass, label }: { pass: boolean; label: string }) {
    return (
      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${pass ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
        {label} {pass ? "✓" : "✗"}
      </span>
    );
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
          <input
            type="color"
            value={hex}
            onChange={(e) => { const r = hexToRgb(e.target.value); if (r) setRgb(r); }}
            className="h-32 w-32 cursor-pointer rounded-2xl border border-slate-300"
          />
          <div className="grid gap-3">
            <div>
              <Label>HEX</Label>
              <div className="flex gap-2">
                <TextInput value={hex} onChange={(e) => { const r = hexToRgb(e.target.value); if (r) setRgb(r); }} />
                <CopyButton text={hex} />
              </div>
            </div>
            <div>
              <Label>RGB</Label>
              <div className="flex gap-2">
                <TextInput
                  value={`${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}`}
                  onChange={(e) => {
                    const p = e.target.value.split(",").map((x) => parseInt(x.trim(), 10));
                    if (p.length === 3 && p.every((n) => n >= 0 && n <= 255)) setRgb({ r: p[0], g: p[1], b: p[2] });
                  }}
                />
                <CopyButton text={`rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`} />
              </div>
            </div>
            <div>
              <Label>HSL</Label>
              <div className="flex gap-2">
                <TextInput
                  value={`${hsl.h}, ${hsl.s}%, ${hsl.l}%`}
                  onChange={(e) => {
                    const p = e.target.value.replace(/%/g, "").split(",").map((x) => parseInt(x.trim(), 10));
                    if (p.length === 3) setRgb(hslToRgb(p[0], p[1], p[2]));
                  }}
                />
                <CopyButton text={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Shade scale (click to copy)</h3>
        <div className="flex overflow-hidden rounded-xl">
          {shades.map((c, i) => (
            <button
              key={i}
              title={c}
              onClick={() => navigator.clipboard.writeText(c)}
              className="h-14 flex-1 transition hover:scale-y-110"
              style={{ background: c }}
            />
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-slate-800">WCAG contrast</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3">
            <div className="mb-2 rounded-lg p-3 text-center font-bold" style={{ background: "#fff", color: hex }}>Text on white</div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">{cWhite.toFixed(2)}:1</span>
              <span className="flex gap-1">
                <Badge pass={cWhite >= 4.5} label="AA" />
                <Badge pass={cWhite >= 3} label="Large" />
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <div className="mb-2 rounded-lg p-3 text-center font-bold" style={{ background: "#000", color: hex }}>Text on black</div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">{cBlack.toFixed(2)}:1</span>
              <span className="flex gap-1">
                <Badge pass={cBlack >= 4.5} label="AA" />
                <Badge pass={cBlack >= 3} label="Large" />
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
