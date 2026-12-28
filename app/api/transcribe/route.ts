import { limited } from "@/lib/limit";

function ask(audio: File, language?: string) {
  const body = new FormData();
  body.append("file", audio);
  body.append("model", "whisper-large-v3");
  body.append("response_format", "verbose_json");
  if (language) body.append("language", language);

  return fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body,
  });
}

export async function POST(req: Request) {
  if (limited(req))
    return Response.json({ error: "Daily limit reached. Try tomorrow." }, { status: 429 });

  const audio = (await req.formData()).get("audio");
  if (!(audio instanceof File) || audio.size > 4_000_000)
    return Response.json({ error: "Recording is missing or too long" }, { status: 400 });

  let r = await ask(audio);
  if (!r.ok) return Response.json({ error: `Groq error ${r.status}` }, { status: 502 });
  let data = await r.json();

  // Urdu is often detected as Hindi, so write it in Urdu script
  if (String(data.language).toLowerCase() === "hindi") {
    r = await ask(audio, "ur");
    if (r.ok) data = await r.json();
  }
  return Response.json({ text: data.text });
}