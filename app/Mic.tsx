"use client";
import { useRef, useState } from "react";

export default function Mic({ onText }: { onText: (t: string) => void }) {
  const stopRef = useRef<(keep: boolean) => void>(() => {});
  const [state, setState] = useState<"idle" | "recording" | "working">("idle");
  const [levels, setLevels] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(0);
  

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audio = new AudioContext();
      await audio.resume();
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const began = Date.now();
      let keep = false;
      let loudest = 0;

      const timer = setInterval(() => {
        analyser.getByteTimeDomainData(samples);
        const peak = Math.max(...samples.map((v) => Math.abs(v - 128))) / 128;
        loudest = Math.max(loudest, peak);
        setLevels((old) => [...old.slice(-39), peak]);
        setSeconds(Math.floor((Date.now() - began) / 1000));
      }, 100);

      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        audio.close();
        // Silence makes the speech model invent words, so don't send it
      if (!keep) return setState("idle");
if (loudest < 0.01) {
  alert("Aawaz nahi aayi. Windows mein microphone check karein.");
  return setState("idle");
}
        setState("working");
        try {
          const ext = rec.mimeType.includes("mp4") ? "mp4" : "webm";
          const form = new FormData();
          form.append("audio", new File(chunks, `voice.${ext}`, { type: rec.mimeType }));
       
          const r = await fetch("/api/transcribe", { method: "POST", body: form });
          const data = await r.json();
          if (r.ok) onText(data.text);
          else alert(data.error);
        } catch {
          alert("Could not turn speech into text.");
        }
        setState("idle");
      };

      stopRef.current = (k) => { keep = k; rec.stop(); };
      setLevels([]);
      setSeconds(0);
      rec.start();
      setState("recording");
    } catch {
      alert("Please allow microphone access.");
    }
  }

  return (
    <>
   
      <button type="button" className="mic" onClick={start} disabled={state !== "idle"} aria-label="Speak">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      </button>

      {state !== "idle" && (
        <div className="voice">
          {state === "working" ? (
            <span className="voice-wave">Transcribing...</span>
          ) : (
            <>
              <button type="button" onClick={() => stopRef.current(false)} aria-label="Cancel">✕</button>
              <span className="voice-wave">
                {levels.map((l, i) => <i key={i} style={{ height: 3 + l * 36 }} />)}
              </span>
              <span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
              <button type="button" onClick={() => stopRef.current(true)} aria-label="Done">✓</button>
            </>
          )}
        </div>
      )}
    </>
  );
}