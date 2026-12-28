import { limited } from "@/lib/limit";

export async function POST(req: Request) {
  if (limited(req))
    return Response.json({ error: "Daily limit reached. Try tomorrow." }, { status: 429 });

  const audio = (await req.formData()).get("audio");
  if (!(audio instanceof File) || audio.size > 4_000_000)
    return Response.json({ error: "Recording is missing or too long" }, { status: 400 });

  const body = new FormData();
  body.append("file", audio);
  body.append("model", "whisper-large-v3-turbo");

  const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body,
  });
  if (!r.ok) return Response.json({ error: `Groq error ${r.status}` }, { status: 502 });
  return Response.json({ text: (await r.json()).text });
}