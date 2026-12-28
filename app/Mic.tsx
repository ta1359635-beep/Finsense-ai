"use client";
import { useRef, useState } from "react";

export default function Mic({ onText }: { onText: (t: string) => void }) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);

  async function toggle() {
    if (recording) {
      recorder.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const ext = rec.mimeType.includes("mp4") ? "mp4" : "webm";
        const form = new FormData();
        form.append("audio", new File(chunks, `voice.${ext}`, { type: rec.mimeType }));
        const r = await fetch("/api/transcribe", { method: "POST", body: form });
        const data = await r.json();
        if (r.ok) onText(data.text);
        else alert(data.error);
      };
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      alert("Please allow microphone access.");
    }
  }

  return (
    <button type="button" onClick={toggle} aria-label={recording ? "Stop recording" : "Speak"}>
      {recording ? "■" : "🎤"}
    </button>
  );
}