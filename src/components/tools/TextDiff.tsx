"use client";

import { useState } from "react";
import { Button, Card, TextArea, Label, Stat } from "@/components/ui";

type Row = { type: "same" | "add" | "del"; text: string };

function diffLines(a: string[], b: string[]): Row[] {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const rows: Row[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ type: "same", text: a[i] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "del", text: a[i++] });
    } else {
      rows.push({ type: "add", text: b[j++] });
    }
  }
  while (i < n) rows.push({ type: "del", text: a[i++] });
  while (j < m) rows.push({ type: "add", text: b[j++] });
  return rows;
}

export default function TextDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);

  function compare() {
    setRows(diffLines(left.split("\n"), right.split("\n")));
  }

  const added = rows?.filter((r) => r.type === "add").length ?? 0;
  const removed = rows?.filter((r) => r.type === "del").length ?? 0;
  const same = rows?.filter((r) => r.type === "same").length ?? 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Original</Label>
          <TextArea rows={8} value={left} onChange={(e) => setLeft(e.target.value)} placeholder="Paste the original text…" />
        </div>
        <div>
          <Label>Changed</Label>
          <TextArea rows={8} value={right} onChange={(e) => setRight(e.target.value)} placeholder="Paste the changed text…" />
        </div>
      </div>

      <Button onClick={compare} disabled={!left && !right}>🆚 Compare</Button>

      {rows && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Added" value={`+${added}`} accent />
            <Stat label="Removed" value={`−${removed}`} />
            <Stat label="Unchanged" value={same} />
          </div>
          <Card className="overflow-x-auto">
            <pre className="text-xs leading-relaxed">
              {rows.map((r, i) => (
                <div
                  key={i}
                  className={
                    r.type === "add"
                      ? "bg-emerald-50 text-emerald-800"
                      : r.type === "del"
                        ? "bg-rose-50 text-rose-800"
                        : "text-slate-600"
                  }
                >
                  <span className="select-none pr-2 text-slate-400">
                    {r.type === "add" ? "+" : r.type === "del" ? "−" : " "}
                  </span>
                  {r.text || " "}
                </div>
              ))}
            </pre>
          </Card>
        </>
      )}
    </div>
  );
}
