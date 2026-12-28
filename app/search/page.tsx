"use client";
import { useState } from "react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";

type Data = { answer?: string; error?: string; links?: { title: string; url: string }[] };

export default function Search() {
  const [q, setQ] = useState("");
  const [data, setData] = useState<Data>({});
  const [loading, setLoading] = useState(false);

  async function search() {
    if (!q.trim() || loading) return;
    setLoading(true);
    setData({});
    try {
      const r = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      setData(await r.json());
    } catch {
      setData({ error: "Something went wrong" });
    }
    setLoading(false);
  }

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Finance Search</h1>
      <input
        className="w-full border rounded p-3 bg-transparent"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && search()}
        placeholder="USD to PKR rate today"
      />
      <button className="border rounded px-4 py-2" onClick={search}>
        {loading ? "Searching..." : "Search"}
      </button>
      {data.error && <p className="text-red-500">{data.error}</p>}
      {data.answer && <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.answer}</ReactMarkdown>}
      <ol className="list-decimal pl-5">
        {data.links?.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noreferrer" className="underline">{l.title}</a>
          </li>
        ))}
      </ol>
    </main>
  );
}