import { limited } from "@/lib/limit";
const SYSTEM = `You are FinSense, an educational finance assistant.
Reply in English. Use Roman Urdu only if the user writes in Roman Urdu.
The user is in Pakistan, so use PKR unless they say otherwise.
Never promise returns. Say this is not financial advice.
If the user writes in Urdu script, reply in Urdu.

Always return only JSON in one of these two shapes:
{"type":"questions","questions":[{"q":"...","options":["...","...","..."]}]}
{"type":"answer","text":"..."}

If key details are missing, ask up to 3 multiple-choice questions.
Never ask for a detail the user already gave.
Format answers with simple Markdown: bold and lists. No tables.`;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  if (limited(req)) {
    return Response.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { messages } = await req.json();
  if (!Array.isArray(messages) || messages.length === 0)
    return Response.json({ error: "Invalid messages" }, { status: 400 });

  const history: Msg[] = messages.slice(-8).map((m: Msg) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 4000),
  }));

const prev = history[history.length - 2];
const asked = prev?.role === "assistant" && prev.content.includes('"questions"');
  const system = asked
    ? SYSTEM + "\nYou have already replied once. Do not ask more questions. Return type answer."
    : SYSTEM;

  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, ...history],
    }),
  });

  if (!r.ok)
    return Response.json({ error: `Groq error ${r.status}` }, { status: r.status });

  const data = await r.json();
  return Response.json({ reply: data.choices[0].message.content });
}