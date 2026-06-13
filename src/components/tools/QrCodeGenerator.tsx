"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, Label, Select, TextInput } from "@/components/ui";
import { downloadDataUrl, downloadBlob } from "@/lib/utils";

type Mode = "url" | "text" | "wifi" | "email";

export default function QrCodeGenerator() {
  const [mode, setMode] = useState<Mode>("url");
  const [url, setUrl] = useState("https://");
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [enc, setEnc] = useState("WPA");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const [sizePx, setSizePx] = useState(512);
  const [ecl, setEcl] = useState<"L" | "M" | "Q" | "H">("M");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function payload(): string {
    if (mode === "url") return url;
    if (mode === "text") return text;
    if (mode === "wifi") return `WIFI:T:${enc};S:${ssid};P:${wifiPass};;`;
    return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  }

  const data = payload();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!canvasRef.current || !data) return;
      const QRCode = (await import("qrcode")).default;
      if (cancelled) return;
      await QRCode.toCanvas(canvasRef.current, data, {
        width: sizePx,
        margin: 2,
        errorCorrectionLevel: ecl,
        color: { dark: fg, light: bg },
      });
    })();
    return () => { cancelled = true; };
  }, [data, fg, bg, sizePx, ecl]);

  async function downloadSvg() {
    const QRCode = (await import("qrcode")).default;
    const svg = await QRCode.toString(data, { type: "svg", errorCorrectionLevel: ecl, color: { dark: fg, light: bg } });
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
  }

  return (
    <div className="space-y-5">
      <Card>
        <Label>Content type</Label>
        <Select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          <option value="url">Website URL</option>
          <option value="text">Plain text</option>
          <option value="wifi">Wi-Fi login</option>
          <option value="email">Email</option>
        </Select>

        <div className="mt-4 space-y-3">
          {mode === "url" && <TextInput value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />}
          {mode === "text" && <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder="Any text…" />}
          {mode === "wifi" && (
            <>
              <TextInput value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="Network name (SSID)" />
              <TextInput value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} placeholder="Password" />
              <Select value={enc} onChange={(e) => setEnc(e.target.value)}>
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No password</option>
              </Select>
            </>
          )}
          {mode === "email" && (
            <>
              <TextInput value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
              <TextInput value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject (optional)" />
            </>
          )}
        </div>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-sm font-bold text-slate-800">Style</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Foreground</Label>
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-300" />
            </div>
            <div>
              <Label>Background</Label>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-300" />
            </div>
            <div>
              <Label>Size</Label>
              <Select value={sizePx} onChange={(e) => setSizePx(Number(e.target.value))}>
                <option value={256}>256 px</option>
                <option value={512}>512 px</option>
                <option value={1000}>1000 px</option>
              </Select>
            </div>
            <div>
              <Label>Error correction</Label>
              <Select value={ecl} onChange={(e) => setEcl(e.target.value as typeof ecl)}>
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center">
          <canvas ref={canvasRef} className="max-w-full rounded-lg" style={{ width: 220, height: 220 }} />
          <div className="mt-4 flex gap-2">
            <Button onClick={() => canvasRef.current && downloadDataUrl(canvasRef.current.toDataURL("image/png"), "qr-code.png")} disabled={!data}>
              ⬇ PNG
            </Button>
            <Button variant="secondary" onClick={() => void downloadSvg()} disabled={!data}>
              ⬇ SVG
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
