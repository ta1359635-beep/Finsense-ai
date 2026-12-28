"use client";
import { useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import ClarifyingCard from "./ClarifyingCard";
import Snow from "./Snow";
import Mic from "./Mic";

type Msg = { role: "user" | "assistant"; content: string };

function parse(s: string) {
  try { return JSON.parse(s); } catch { return { type: "answer", text: s }; }
}

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(content: string) {
    if (!content.trim() || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setMessages([...next, { role: "assistant", content: data.reply }]);
      setText("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
    setLoading(false);
  }

  const home = messages.length === 0;
  const last = messages[messages.length - 1];
  const lastData = last?.role === "assistant" ? parse(last.content) : null;

  return (
    <main className={`chat ${home ? "home" : ""}`}>
      <Snow />
      {home && <h1 className="greeting">What shall we figure out today?</h1>}

      {messages.map((m, i) => {
        if (m.role === "user") return <p key={i} className="bubble">{m.content}</p>;
        const d = parse(m.content);
        return d.type === "answer" ? (
          <div key={i} className="answer"><ReactMarkdown>{d.text}</ReactMarkdown></div>
        ) : null;
      })}

      {lastData?.type === "questions" && (
        <ClarifyingCard key={messages.length} questions={lastData.questions} onDone={send} loading={loading} />
      )}

      <div className="tools">
        <Link href="/analyzer" className="tool">📊 Analyze statement</Link>
        <Link href="/search" className="tool">🔎 Finance search</Link>
        {home ? (
          <>
            <button className="tool" onClick={() => send("I want to invest")}>💰 Invest</button>
            <button className="tool" onClick={() => send("Make my monthly budget")}>🧾 Budget</button>
          </>
        ) : (
          <button className="tool" onClick={() => { setMessages([]); setError(""); }}>＋ New chat</button>
        )}
      </div>

      <div className="composer">
        
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); }
          }}
          placeholder="Ask a money question..."
        />
        <Mic onText={(t) => setText((old) => `${old} ${t}`.trim())} />
        <button aria-label="Send" disabled={loading} onClick={() => send(text)}>
          {loading ? "…" : "↑"}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </main>
  );
}