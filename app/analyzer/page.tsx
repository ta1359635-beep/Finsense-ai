"use client";
import { useState } from "react";
import { readPdf, type Row } from "@/lib/pdf";
import Papa from "papaparse";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";



const RULES: [string, RegExp][] = [
  ["Bank Fees", /fee|charge/i],
  ["Food", /foodpanda|kfc|restaurant/i],
  ["Travel", /careem|indrive|fuel|pso/i],
  ["Bills", /electric|ptcl|gas|bill/i],
  ["Groceries", /mart|market|imtiaz/i],
  ["Shopping", /daraz/i],
];

const category = (d: string) => RULES.find(([, r]) => r.test(d))?.[0] ?? "Other";

export default function Analyzer() {
  const [rows, setRows] = useState<Row[]>([]);
const [note, setNote] = useState("");

 async function upload(file?: File) {
  if (!file) return;
  setRows([]);
  setNote("");
  const valid = (list: Row[]) => list.filter((r) => r.description && Number(r.amount) > 0);

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => setRows(valid(res.data)),
    });
    return;
  }

  try {
    const result = await readPdf(file);
    setRows(valid(result.rows));
    if (!result.rows.length) setNote("No transactions found in this PDF layout.");
    else if (result.skipped)
      setNote(`${result.skipped} dated line(s) could not be read, so the total may be incomplete.`);
  } catch {
    setNote("Could not open this PDF. It may be password protected or damaged.");
  }
}

  const totals: Record<string, number> = {};
  rows.forEach((r) => {
    const c = category(r.description);
    totals[c] = (totals[c] ?? 0) + Number(r.amount);
  });
  const data = Object.entries(totals).map(([name, amount]) => ({ name, amount }));
  const total = data.reduce((sum, d) => sum + d.amount, 0);

  const keys = rows.map((r) => `${r.date}|${r.description}|${r.amount}`);
  const flags = rows.filter(
    (r, i) => category(r.description) === "Bank Fees" || keys.indexOf(keys[i]) !== i
  );

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Statement Analyzer</h1>
      <p className="text-sm">Sirf farzi data use karein.</p>
     <input type="file" accept=".csv,.pdf" onChange={(e) => upload(e.target.files?.[0])} />
{note && <p>{note}</p>}

      {rows.length > 0 && (
        <>
          <p className="text-lg">Total: PKR {total.toLocaleString()}</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <XAxis dataKey="name" fontSize={11} interval={0} angle={-30} textAnchor="end" height={60} />
              <YAxis />
              <Tooltip cursor={false} />
              <Bar dataKey="amount" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
          <h2 className="font-semibold">Check karein (fees ya duplicate)</h2>
          <ul className="list-disc pl-5">
            {flags.map((r, i) => (
              <li key={i}>{r.date}: {r.description}, PKR {r.amount}</li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}