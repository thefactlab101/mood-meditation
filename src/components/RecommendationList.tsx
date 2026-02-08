"use client";

import { motion } from "framer-motion";
import type { Recommendation } from "@/lib/types";
import Card from "@/components/Card";

export default function RecommendationList({
  recommendation,
  onChoose,
}: {
  recommendation: Recommendation | null;
  onChoose: (meditationId: string) => void;
}) {
  if (!recommendation) return null;

  return (
    <motion.div
      key={recommendation.meditation.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="space-y-4">
        <div>
          <div className="text-lg font-semibold text-ink">
            {recommendation.meditation.title}
          </div>
          <p className="text-sm text-ink/60">{recommendation.meditation.goal}</p>
        </div>
        <div className="space-y-2 text-xs text-ink/70">
          {recommendation.reasons.map((reason) => (
            <div
              key={reason}
              className="rounded-2xl border border-ink/10 bg-surface/80 px-3 py-2"
            >
              {reason}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onChoose(recommendation.meditation.id)}
          className="rounded-full bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-surface transition hover:-translate-y-0.5"
        >
          Start now
        </button>
      </Card>
    </motion.div>
  );
}
