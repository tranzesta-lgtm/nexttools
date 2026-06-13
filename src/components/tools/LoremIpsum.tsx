"use client";

import { useState } from "react";
import { Button, Card, Label, Select, TextInput, TextArea, CopyButton } from "@/components/ui";

const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor " +
  "incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud " +
  "exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute " +
  "irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur " +
  "excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt " +
  "mollit anim id est laborum"
).split(" ");

function rand(max: number) {
  return Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * max);
}

function sentence(): string {
  const len = 8 + rand(9);
  const s = Array.from({ length: len }, () => WORDS[rand(WORDS.length)]).join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

function paragraph(): string {
  const len = 4 + rand(4);
  return Array.from({ length: len }, sentence).join(" ");
}

export default function LoremIpsum() {
  const [amount, setAmount] = useState(3);
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [classic, setClassic] = useState(true);
  const [html, setHtml] = useState(false);
  const [output, setOutput] = useState("");

  function generate() {
    const count = Math.max(1, Math.min(amount, 200));
    let parts: string[] = [];
    if (unit === "paragraphs") parts = Array.from({ length: count }, paragraph);
    else if (unit === "sentences") parts = [Array.from({ length: count }, sentence).join(" ")];
    else parts = [Array.from({ length: count }, () => WORDS[rand(WORDS.length)]).join(" ") + "."];

    if (classic && parts.length > 0) {
      const lead = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, ";
      parts[0] = lead + parts[0].charAt(0).toLowerCase() + parts[0].slice(1);
    }
    setOutput(html ? parts.map((p) => `<p>${p}</p>`).join("\n") : parts.join("\n\n"));
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Amount</Label>
            <TextInput type="number" min={1} max={200} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 1)} />
          </div>
          <div>
            <Label>Unit</Label>
            <Select value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </Select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={classic} onChange={(e) => setClassic(e.target.checked)} className="accent-brand-600" />
            Start with &quot;Lorem ipsum dolor…&quot;
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={html} onChange={(e) => setHtml(e.target.checked)} className="accent-brand-600" />
            HTML output (&lt;p&gt; tags)
          </label>
        </div>
        <div className="mt-4">
          <Button onClick={generate}>📜 Generate</Button>
        </div>
      </Card>

      {output && (
        <Card>
          <div className="mb-3 flex justify-end">
            <CopyButton text={output} />
          </div>
          <TextArea readOnly rows={10} value={output} className={html ? "" : "font-sans"} />
        </Card>
      )}
    </div>
  );
}
