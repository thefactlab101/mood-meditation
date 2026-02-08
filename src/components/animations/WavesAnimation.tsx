"use client";

import { motion } from "framer-motion";

export default function WavesAnimation({ progress }: { progress: number }) {
  return (
    <div className="relative h-56 overflow-hidden rounded-3xl border border-ink/10 bg-surface/70">
      <motion.div
        className="absolute -bottom-10 left-0 h-40 w-full rounded-[50%] bg-ink/10"
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-16 left-0 h-36 w-full rounded-[50%] bg-ink/15"
        animate={{ y: [0, -18, 0] }}
        transition={{ duration: 5, repeat: Infinity, delay: 0.5 }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold uppercase tracking-[0.3em] text-ink/60">
        {Math.round(progress * 100)}% complete
      </div>
    </div>
  );
}
