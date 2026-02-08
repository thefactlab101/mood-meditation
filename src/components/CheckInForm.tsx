"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { MoodCheckIn, MoodLabel } from "@/lib/types";
import MoodSlider from "@/components/MoodSlider";
import { getMoodLabel } from "@/lib/utils";

export default function CheckInForm({
  mode,
  defaultValues,
  timeAvailable,
  onTimeChange,
  submitLabel,
  onSubmit,
}: {
  mode: "pre" | "post";
  defaultValues?: Partial<MoodCheckIn>;
  timeAvailable?: number;
  onTimeChange?: (value: number) => void;
  submitLabel?: string;
  onSubmit: (checkIn: MoodCheckIn) => void;
}) {
  const [mood, setMood] = useState(defaultValues?.mood ?? 5);
  const [subMood, setSubMood] = useState(defaultValues?.subMood ?? "");
  const [emotions] = useState(defaultValues?.emotions ?? []);
  const [note] = useState(defaultValues?.note ?? "");
  const [stepIndex, setStepIndex] = useState(0);

  const submitCheckIn = () => {
    const checkIn: MoodCheckIn = {
      mood,
      label: getMoodLabel(mood),
      subMood: subMood || undefined,
      emotions,
      note: note.trim() ? note.trim() : undefined,
      timestamp: new Date().toISOString(),
      quick: true,
    };
    onSubmit(checkIn);
  };

  const steps = useMemo(() => {
    if (mode === "pre") {
      return ["mood", "submood", "time"] as const;
    }
    return ["mood"] as const;
  }, [mode]);

  const getSubMoods = (label: MoodLabel) => {
    if (["Very low", "Low"].includes(label)) {
      return [
        { label: "Sad", emoji: "😔" },
        { label: "Lonely", emoji: "🌙" },
        { label: "Empty", emoji: "🫥" },
        { label: "Hopeless", emoji: "🪨" },
        { label: "Tired", emoji: "😴" },
        { label: "Disappointed", emoji: "🥀" },
      ];
    }
    if (label === "Uneasy") {
      return [
        { label: "Anxious", emoji: "😰" },
        { label: "Worried", emoji: "😟" },
        { label: "Overwhelmed", emoji: "🌪️" },
        { label: "Restless", emoji: "⚡" },
        { label: "On edge", emoji: "🧩" },
        { label: "Uncertain", emoji: "🌫️" },
      ];
    }
    if (label === "Neutral") {
      return [
        { label: "Calm", emoji: "😌" },
        { label: "Content", emoji: "🙂" },
        { label: "Grounded", emoji: "🪵" },
        { label: "Steady", emoji: "🧘" },
        { label: "Okay", emoji: "🫶" },
        { label: "Quiet", emoji: "🤫" },
      ];
    }
    if (label === "Okay" || label === "Good") {
      return [
        { label: "Hopeful", emoji: "🌤️" },
        { label: "Open", emoji: "🌿" },
        { label: "Focused", emoji: "🎯" },
        { label: "Balanced", emoji: "⚖️" },
        { label: "Encouraged", emoji: "💫" },
        { label: "Light", emoji: "✨" },
      ];
    }
    return [
      { label: "Joyful", emoji: "😊" },
      { label: "Excited", emoji: "🤩" },
      { label: "Energized", emoji: "⚡" },
      { label: "Inspired", emoji: "🌈" },
      { label: "Grateful", emoji: "🙏" },
      { label: "Optimistic", emoji: "🌞" },
    ];
  };

  const currentStep = steps[stepIndex];
  const canGoBack = stepIndex > 0;
  const canGoNext = stepIndex < steps.length - 1;

  // No extra steps for v1.

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submitCheckIn();
      }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-ink/60">
        <span>
          Step {stepIndex + 1} of {steps.length}
        </span>
        <span>{mode === "pre" ? "Pre check-in" : "Post check-in"}</span>
      </div>

      {currentStep === "mood" && (
        <div className="space-y-3">
          <MoodSlider value={mood} onChange={setMood} />
        </div>
      )}

      {currentStep === "submood" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="rounded-2xl border border-ink/10 bg-surface/70 px-4 py-3 text-xs uppercase tracking-[0.18em] text-ink/60">
            Choose a word that fits best.
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {getSubMoods(getMoodLabel(mood)).map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setSubMood(option.label)}
                className={`rounded-xl border px-3 py-3 text-left text-xs font-semibold transition text-ink !text-ink ${
                  subMood === option.label
                    ? "border-ink/60 bg-surface shadow-lg"
                    : "border-ink/20 bg-surface hover:border-ink/40 dark:border-white/20 dark:bg-white/10 dark:text-white"
                }`}
              >
                <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent/60 to-accent-2/60 text-base">
                  {option.emoji}
                </div>
                <div>{option.label}</div>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {currentStep === "time" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="rounded-2xl border border-ink/10 bg-surface/70 px-4 py-3 text-xs uppercase tracking-[0.18em] text-ink/60">
            Pick a short window. We will match a session to it.
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {[3, 5, 10].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onTimeChange?.(option);
                }}
                className={`rounded-2xl border px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition ${
                  timeAvailable === option
                    ? "border-ink bg-ink text-surface"
                    : "border-ink/20 bg-surface hover:border-ink/40 dark:border-white/20 dark:bg-white/10"
                }`}
                style={{
                  color:
                    timeAvailable === option
                      ? "var(--surface)"
                      : "var(--ink)",
                }}
              >
                {option} min
              </button>
            ))}
          </div>
        </motion.div>
      )}


      <div className="flex flex-wrap gap-3">
        {canGoBack && (
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            className="btn-primary"
          >
            Back
          </button>
        )}
        {canGoNext ? (
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
            className="btn-primary"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={submitCheckIn}
            className="btn-primary"
          >
            {submitLabel ?? (mode === "pre" ? "Start meditation" : "Save reflection")}
          </button>
        )}
      </div>
    </form>
  );
}
