"use client";
import { useState } from "react";

const flakes = Array.from({ length: 45 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: 3 + (i % 4),
  height: 3 + (i % 4),
  opacity: 0.35 + (i % 5) * 0.12,
  animationDuration: `${9 + (i % 7) * 2}s`,
  animationDelay: `-${(i * 13) % 20}s`,
}));

export default function Snow() {
  const [on, setOn] = useState(true);
  return (
    <>
      {on && (
        <div className="snow" aria-hidden="true">
          {flakes.map((f, i) => <span key={i} style={f} />)}
        </div>
      )}
      <button className="snow-toggle" onClick={() => setOn(!on)}>
        ❄ {on ? "Snow on" : "Snow off"}
      </button>
    </>
  );
}