"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { getMoodLabel } from "@/lib/utils";
import { MOOD_EMOJI } from "@/lib/constants";

export default function MoodSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const label = getMoodLabel(value);
  const emoji = MOOD_EMOJI[label];
  const [showFineTune, setShowFineTune] = useState(false);
  const moodOptions = [
    {
      value: 2,
      label: "Very low",
      emoji: "🌧️",
      description: "Heavy, low energy",
    },
    {
      value: 4,
      label: "Uneasy",
      emoji: "☁️",
      description: "Restless, uneasy",
    },
    {
      value: 5,
      label: "Neutral",
      emoji: "🌤️",
      description: "Okay, steady",
    },
    {
      value: 7,
      label: "Good",
      emoji: "☀️",
      description: "Light, open",
    },
    {
      value: 8,
      label: "Bright",
      emoji: "🌞",
      description: "Upbeat, clear",
    },
    {
      value: 10,
      label: "Great",
      emoji: "✨",
      description: "Joyful, lifted",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-ink/60">
        <span>Mood</span>
        <span className="font-semibold text-ink">{label}</span>
      </div>
      <div className="rounded-2xl border border-ink/10 bg-surface/90 px-4 py-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {moodOptions.map((option) => (
            <motion.button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`rounded-2xl border px-4 py-4 text-left transition ${
                value === option.value
                  ? "border-ink/60 bg-surface shadow-lg"
                  : "border-ink/10 bg-surface hover:border-ink/30"
              }`}
            >
              <div
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${
                  value === option.value ? "from-accent to-accent-2" : "from-accent/50 to-accent-2/50"
                } transition`}
              >
                <span className="text-xl">{option.emoji}</span>
              </div>
              <div className="text-sm font-semibold text-ink">{option.label}</div>
              <div className="text-xs text-ink/60">{option.description}</div>
            </motion.button>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          key={label}
          className="mt-4 flex items-center gap-2 text-lg font-semibold text-ink"
        >
          <span className="text-2xl">{emoji}</span>
          {label}
        </motion.div>

        <button
          type="button"
          onClick={() => setShowFineTune((prev) => !prev)}
          className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink/60"
        >
          {showFineTune ? "Hide fine tune" : "Fine tune mood"}
        </button>
        {showFineTune && (
          <div className="mt-3">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={value}
              onChange={(event) => onChange(Number(event.target.value))}
              className="w-full accent-ink"
              aria-label="Mood scale"
            />
            <div className="mt-2 flex justify-between text-xs text-ink/60">
              <span>1</span>
              <span>10</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
