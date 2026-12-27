"use client";
import { useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
type Question = { q: string; options: string[] };

function parse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return { type: "answer", text: s };
  }
}

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<Record<number, string>>({});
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
      setPicked({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
    setLoading(false);
  }

  const last = messages[messages.length - 1];
  const lastData = last?.role === "assistant" ? parse(last.content) : null;
  const questions: Question[] =
    lastData?.type === "questions" ? lastData.questions : [];

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">FinSense AI</h1>

      {messages.map((m, i) => {
        if (m.role === "user")
          return <p key={i} className="border rounded p-3 whitespace-pre-wrap">{m.content}</p>;
        const d = parse(m.content);
        return d.type === "answer" ? (
          <p key={i} className="whitespace-pre-wrap">{d.text}</p>
        ) : null;
      })}

      {questions.map((item, i) => (
        <div key={i} className="space-y-2">
          <p className="font-semibold">{item.q}</p>
          <div className="flex flex-wrap gap-2">
            {item.options.map((o) => (
              <button
                key={o}
                className={`border rounded px-3 py-1 ${picked[i] === o ? "bg-blue-600 text-white" : ""}`}
                onClick={() => setPicked({ ...picked, [i]: o })}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ))}

      {questions.length > 0 && (
        <button
          className="border rounded px-4 py-2 disabled:opacity-50"
          disabled={loading || Object.keys(picked).length < questions.length}
          onClick={() => send(questions.map((x, i) => `${x.q} ${picked[i]}`).join("\n"))}
        >
          Submit answers
        </button>
      )}

      <textarea
        className="w-full border rounded p-3"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ask a money question..."
      />
      <div className="flex gap-2">
        <button className="border rounded px-4 py-2" disabled={loading} onClick={() => send(text)}>
          {loading ? "Thinking..." : "Send"}
        </button>
        <button
          className="border rounded px-4 py-2"
          disabled={loading}
          onClick={() => { setMessages([]); setPicked({}); setError(""); }}
        >
          New chat
        </button>
      </div>
      {error && <p className="text-red-500">{error}</p>}
    </main>
  );
}