"use client";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  }

  return (
    <button onClick={toggle} className="theme-toggle" aria-label="Switch light or dark theme">
      <span className="to-dark">🌙 Dark</span>
      <span className="to-light">☀️ Light</span>
    </button>
  );
}