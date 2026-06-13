"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, CopyButton } from "@/components/ui";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  number: "0123456789",
  symbol: "!@#$%^&*()-_=+[]{};:,.<>?",
};
const LOOKALIKES = /[0O1lI|]/g;

function randomInt(max: number): number {
  // Rejection sampling for unbiased values
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
}

function crackTime(bits: number): string {
  const seconds = 2 ** bits / 1e10;
  if (seconds < 1) return "instantly";
  const units: [number, string][] = [
    [60, "seconds"], [60, "minutes"], [24, "hours"], [365, "days"], [100, "years"],
  ];
  let v = seconds;
  let label = "seconds";
  for (const [div, name] of units) {
    if (v < div) { label = name; break; }
    v /= div;
    label = name === "years" ? "centuries" : name;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString()} ${label}`;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [opts, setOpts] = useState({ lower: true, upper: true, number: true, symbol: true });
  const [noLookalikes, setNoLookalikes] = useState(false);
  const [password, setPassword] = useState("");

  const generate = useCallback(() => {
    const active = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => opts[k]);
    if (active.length === 0) { setPassword(""); return; }
    let pools = active.map((k) => (noLookalikes ? SETS[k].replace(LOOKALIKES, "") : SETS[k]));
    const all = pools.join("");
    const chars: string[] = [];
    // Guarantee one from each selected set
    for (const pool of pools) chars.push(pool[randomInt(pool.length)]);
    while (chars.length < length) chars.push(all[randomInt(all.length)]);
    // Shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    setPassword(chars.slice(0, length).join(""));
  }, [length, opts, noLookalikes]);

  useEffect(() => { generate(); }, [generate]);

  const poolSize = (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => opts[k])
    .reduce((s, k) => s + (noLookalikes ? SETS[k].replace(LOOKALIKES, "").length : SETS[k].length), 0);
  const entropy = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;
  const strength = entropy < 50 ? { label: "Weak", color: "bg-rose-500", w: "33%" } :
    entropy < 80 ? { label: "Strong", color: "bg-amber-500", w: "66%" } :
    { label: "Very strong", color: "bg-emerald-500", w: "100%" };

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <code className="flex-1 select-all break-all font-mono text-lg text-slate-900">{password || "—"}</code>
          <CopyButton text={password} />
          <Button variant="secondary" onClick={generate}>↻</Button>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-600">Strength: {strength.label}</span>
            <span className="text-slate-500">{entropy} bits · cracks in ~{crackTime(entropy)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full rounded-full ${strength.color}`} style={{ width: strength.w }} />
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4">
          <label className="text-sm font-medium text-slate-700">
            Length: <span className="font-bold text-brand-600">{length}</span>
          </label>
          <input type="range" min={8} max={128} value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-2 w-full accent-brand-600" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {([["lower", "Lowercase (a-z)"], ["upper", "Uppercase (A-Z)"], ["number", "Numbers (0-9)"], ["symbol", "Symbols (!@#…)"]] as const).map(([k, lbl]) => (
            <label key={k} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts((o) => ({ ...o, [k]: e.target.checked }))} className="accent-brand-600" />
              {lbl}
            </label>
          ))}
          <label className="col-span-2 flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={noLookalikes} onChange={(e) => setNoLookalikes(e.target.checked)} className="accent-brand-600" />
            Exclude look-alikes (0, O, 1, l, I, |)
          </label>
        </div>
      </Card>
    </div>
  );
}
