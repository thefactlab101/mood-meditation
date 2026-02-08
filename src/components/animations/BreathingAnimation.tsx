"use client";

import { motion } from "framer-motion";

export default function BreathingAnimation({
  phase,
  progress,
}: {
  phase: "inhale" | "exhale" | "hold" | "flow";
  progress: number;
}) {
  const scale = phase === "inhale" ? 1.1 : phase === "exhale" ? 0.9 : 1.0;

  return (
    <div className="relative flex h-56 items-center justify-center">
      <motion.div
        className="absolute h-44 w-44 rounded-full border border-ink/20"
        animate={{ scale }}
        transition={{ duration: 2, repeat: Infinity, repeatType: "mirror" }}
      />
      <motion.div
        className="absolute h-32 w-32 rounded-full bg-ink/10"
        animate={{ scale: 0.85 + progress * 0.3 }}
        transition={{ duration: 1 }}
      />
      <div className="text-xs font-semibold uppercase tracking-[0.3em] text-ink/60">
        {phase}
      </div>
    </div>
  );
}
