"use client";

import { motion } from "framer-motion";

const dots = Array.from({ length: 12 }, (_, index) => index);

export default function ParticlesAnimation({ progress }: { progress: number }) {
  return (
    <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-3xl border border-ink/10 bg-surface/70">
      {dots.map((dot) => (
        <motion.span
          key={dot}
          className="absolute h-2 w-2 rounded-full bg-ink/30"
          initial={{ opacity: 0.3, scale: 0.8 }}
          animate={{
            opacity: [0.2, 0.7, 0.2],
            scale: [0.6, 1.1, 0.6],
            x: [0, (dot - 6) * 8, 0],
            y: [0, (6 - dot) * 6, 0],
          }}
          transition={{ duration: 5 + dot * 0.2, repeat: Infinity }}
        />
      ))}
      <div className="relative z-10 text-xs font-semibold uppercase tracking-[0.3em] text-ink/60">
        Focus {Math.round(progress * 100)}%
      </div>
    </div>
  );
}
