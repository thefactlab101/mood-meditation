"use client";

import { useAppStore } from "@/store/useAppStore";

export default function ThemeToggle() {
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-panel px-3 py-2 text-xs font-semibold text-ink/70 transition hover:border-ink/40 hover:text-ink"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "Dark" : "Light"}
    </button>
  );
}
