"use client";

import { useState } from "react";
import { Card, Label, Select, TextInput, Button } from "@/components/ui";

type Units = Record<string, number>;
const CATEGORIES: Record<string, Units> = {
  Length: { Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344 },
  Weight: { Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Tonne: 1000, Ounce: 0.0283495, Pound: 0.453592, Stone: 6.35029 },
  "Data size": { Byte: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3 },
  Speed: { "m/s": 1, "km/h": 0.277778, mph: 0.44704, Knot: 0.514444 },
  Area: { "cm²": 0.0001, "m²": 1, Hectare: 10000, "km²": 1e6, "ft²": 0.092903, Acre: 4046.86 },
};

function tempConvert(v: number, from: string, to: string): number {
  let c = v;
  if (from === "Fahrenheit") c = (v - 32) * (5 / 9);
  else if (from === "Kelvin") c = v - 273.15;
  if (to === "Celsius") return c;
  if (to === "Fahrenheit") return c * (9 / 5) + 32;
  return c + 273.15;
}

function fmt(n: number): string {
  if (!isFinite(n)) return "—";
  return parseFloat(n.toPrecision(6)).toString();
}

export default function UnitConverter() {
  const [category, setCategory] = useState("Length");
  const isTemp = category === "Temperature";
  const units = isTemp ? { Celsius: 1, Fahrenheit: 1, Kelvin: 1 } : CATEGORIES[category];
  const keys = Object.keys(units);

  const [from, setFrom] = useState(keys[0]);
  const [to, setTo] = useState(keys[1] ?? keys[0]);
  const [value, setValue] = useState("1");

  const num = parseFloat(value);
  let result = "";
  if (!isNaN(num)) {
    result = isTemp ? fmt(tempConvert(num, from, to)) : fmt((num * units[from]) / units[to]);
  }

  function changeCategory(c: string) {
    setCategory(c);
    const k = c === "Temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(CATEGORIES[c]);
    setFrom(k[0]);
    setTo(k[1] ?? k[0]);
  }

  return (
    <div className="space-y-5">
      <Card>
        <Label>Category</Label>
        <Select value={category} onChange={(e) => changeCategory(e.target.value)}>
          {[...Object.keys(CATEGORIES), "Temperature"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>

        <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <Label>From</Label>
            <TextInput type="number" value={value} onChange={(e) => setValue(e.target.value)} />
            <Select value={from} onChange={(e) => setFrom(e.target.value)} className="mt-2">
              {keys.map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </div>
          <Button variant="secondary" onClick={() => { setFrom(to); setTo(from); }} className="mb-1">⇄</Button>
          <div>
            <Label>To</Label>
            <div className="flex h-[42px] items-center rounded-xl border border-slate-300 bg-slate-50 px-3.5 font-mono text-sm font-bold text-brand-700">
              {result || "—"}
            </div>
            <Select value={to} onChange={(e) => setTo(e.target.value)} className="mt-2">
              {keys.map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Quick reference</h3>
        <ul className="grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
          {keys.slice(0, 6).map((u) => (
            <li key={u} className="flex justify-between border-b border-slate-100 py-1">
              <span>1 {from}</span>
              <span className="font-mono text-slate-800">
                {isTemp ? fmt(tempConvert(1, from, u)) : fmt(units[from] / units[u])} {u}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
