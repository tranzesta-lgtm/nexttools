"use client";

import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import { Button, Card, CopyButton, TextArea, ErrorBox, Stat } from "@/components/ui";
import { formatBytes, downloadDataUrl } from "@/lib/utils";

export default function ImageToBase64() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [dataUri, setDataUri] = useState("");
  const [name, setName] = useState("image");
  const [decodeInput, setDecodeInput] = useState("");
  const [error, setError] = useState("");

  function onFiles(list: File[]) {
    setError("");
    const file = list[0];
    setName(file.name.replace(/\.[^.]+$/, ""));
    const reader = new FileReader();
    reader.onload = () => setDataUri(reader.result as string);
    reader.onerror = () => setError("Could not read file");
    reader.readAsDataURL(file);
  }

  const htmlSnippet = dataUri ? `<img src="${dataUri}" alt="${name}" />` : "";
  const cssSnippet = dataUri ? `background-image: url("${dataUri}");` : "";

  const decodedValid = /^data:image\//.test(decodeInput.trim());

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <Button variant={mode === "encode" ? "primary" : "secondary"} onClick={() => setMode("encode")}>
          Image → Base64
        </Button>
        <Button variant={mode === "decode" ? "primary" : "secondary"} onClick={() => setMode("decode")}>
          Base64 → Image
        </Button>
      </div>

      {mode === "encode" ? (
        <>
          <FileDrop accept="image/*" onFiles={onFiles} hint="Any image format" />
          {dataUri && (
            <Card>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <Stat label="Encoded size" value={formatBytes(dataUri.length)} accent />
                <Stat label="Format" value={dataUri.slice(5, dataUri.indexOf(";")).replace("image/", "").toUpperCase()} />
              </div>
              <TextArea readOnly rows={4} value={dataUri} className="text-xs" />
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton text={dataUri} label="Copy data URI" />
                <CopyButton text={htmlSnippet} label="Copy <img> tag" />
                <CopyButton text={cssSnippet} label="Copy CSS" />
              </div>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <TextArea
            rows={5}
            value={decodeInput}
            onChange={(e) => setDecodeInput(e.target.value)}
            placeholder="Paste a data:image/... URI here"
            className="text-xs"
          />
          {decodeInput && !decodedValid && (
            <p className="mt-2 text-xs text-rose-600">
              Input should start with <code>data:image/</code>
            </p>
          )}
          {decodedValid && (
            <div className="mt-4 space-y-3">
              <div className="flex justify-center rounded-xl bg-slate-100 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={decodeInput} alt="Decoded" className="max-h-72 max-w-full rounded-lg" />
              </div>
              <Button onClick={() => downloadDataUrl(decodeInput, "decoded-image.png")}>
                ⬇ Download image
              </Button>
            </div>
          )}
        </Card>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
