"use client";

import { EMOTIONS } from "@/lib/constants";
import type { Emotion } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function EmotionChips({
  selected,
  onChange,
}: {
  selected: Emotion[];
  onChange: (value: Emotion[]) => void;
}) {
  const toggle = (emotion: Emotion) => {
    if (selected.includes(emotion)) {
      onChange(selected.filter((item) => item !== emotion));
    } else {
      onChange([...selected, emotion]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-sm uppercase tracking-[0.2em] text-ink/60">Emotions</div>
      <div className="flex flex-wrap gap-2">
        {EMOTIONS.map((emotion) => (
          <button
            key={emotion}
            type="button"
            onClick={() => toggle(emotion)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] transition",
              selected.includes(emotion)
                ? "border-ink bg-ink text-surface"
                : "border-ink/15 bg-surface text-ink/60 hover:border-ink/40 hover:text-ink"
            )}
          >
            {emotion}
          </button>
        ))}
      </div>
    </div>
  );
}
