"use client";
import { useState } from "react";

type Question = { q: string; options: string[] };

export default function ClarifyingCard({
  questions,
  onDone,
  loading,
}: {
  questions: Question[];
  onDone: (text: string) => void;
  loading: boolean;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const item = questions[step];

  function choose(value: string) {
    const next = [...answers];
    next[step] = value;
    setAnswers(next);
    setCustom("");
    if (step < questions.length - 1) setStep(step + 1);
    else onDone(questions.map((x, i) => `${x.q} ${next[i]}`).join("\n"));
  }

  return (
    <div className="border border-gray-600 rounded-2xl p-4 space-y-2">
      <div className="flex justify-between gap-3">
        <p className="font-semibold">{item.q}</p>
        <span className="text-sm text-gray-400 whitespace-nowrap">
          {step + 1} of {questions.length}
        </span>
      </div>

      {item.options.map((o, i) => (
        <button
          key={o}
          disabled={loading}
          onClick={() => choose(o)}
          className={`flex w-full gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-500/20 ${
            answers[step] === o ? "bg-gray-500/30" : ""
          }`}
        >
          <span className="text-gray-400">{i + 1}</span>
          {o}
        </button>
      ))}

      <input
        className="w-full rounded-lg border border-gray-600 bg-transparent px-3 py-2"
        placeholder="Something else... (Enter dabayein)"
        value={custom}
        onChange={(e) => setCustom(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && custom.trim()) choose(custom.trim());
        }}
      />

      <div className="flex justify-between text-sm">
        <button disabled={step === 0} onClick={() => setStep(step - 1)} className="disabled:opacity-30">
          ← Back
        </button>
        <button disabled={loading} onClick={() => choose("Skipped")}>
          {loading ? "Thinking..." : "Skip →"}
        </button>
      </div>
    </div>
  );
}