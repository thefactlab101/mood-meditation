"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Onboarding from "@/components/Onboarding";
import Card from "@/components/Card";
import { useAppStore } from "@/store/useAppStore";
import { getStreak, getTotals } from "@/lib/analytics";

export default function HomePage() {
  const onboardingComplete = useAppStore((state) => state.onboardingComplete);
  const sessions = useAppStore((state) => state.sessions);
  const hydrated = useAppStore((state) => state.hydrated);
  const theme = useAppStore((state) => state.theme);

  if (!hydrated) {
    return <div className="text-sm text-ink/60">Loading your space...</div>;
  }

  if (!onboardingComplete) {
    return <Onboarding />;
  }

  const streak = getStreak(sessions);
  const totals = getTotals(sessions);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="relative overflow-hidden bg-gradient-to-br from-accent/15 to-accent-2/15">
          <div className="relative z-10 flex flex-col gap-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
                Today
              </div>
              <h1 className="mt-3 text-3xl font-semibold text-ink">
                Slow down for three minutes.
              </h1>
              <p className="mt-2 text-sm text-ink/70">
                A short reset can steady the rest of your day.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/check-in"
            className="btn-primary"
          >
            Start check-in
          </Link>
          <Link
            href="/tracker"
            className="btn-primary dark:border-white/20 dark:bg-white/10 dark:text-white"
          >
            View progress
          </Link>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
              <span
                className="rounded-full border px-4 py-2 text-ink dark:border-white/20 dark:bg-white/10 dark:text-white"
                style={
                  theme === "dark"
                    ? undefined
                    : { color: "#0b0f14", borderColor: "#0b0f14", backgroundColor: "#ffffff" }
                }
              >
                {streak} day streak
              </span>
              <span
                className="rounded-full border px-4 py-2 text-ink dark:border-white/20 dark:bg-white/10 dark:text-white"
                style={
                  theme === "dark"
                    ? undefined
                    : { color: "#0b0f14", borderColor: "#0b0f14", backgroundColor: "#ffffff" }
                }
              >
                {totals.sessionsCompleted} sessions
              </span>
              <span
                className="rounded-full border px-4 py-2 text-ink dark:border-white/20 dark:bg-white/10 dark:text-white"
                style={
                  theme === "dark"
                    ? undefined
                    : { color: "#0b0f14", borderColor: "#0b0f14", backgroundColor: "#ffffff" }
                }
              >
                {totals.minutes} minutes
              </span>
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
            Quick start
          </div>
          <div className="text-lg font-semibold text-ink">Pick a gentle pace</div>
          <div className="flex flex-wrap gap-2">
            {[3, 5, 10].map((minutes) => (
              <Link
                key={minutes}
                href="/check-in"
                className="rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70 transition hover:border-ink/40 dark:border-white/20 dark:bg-white/10 dark:text-white"
                style={
                  theme === "dark"
                    ? undefined
                    : { color: "#0b0f14", borderColor: "#0b0f14", backgroundColor: "#ffffff" }
                }
              >
                {minutes} min
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
            Daily intention
          </div>
          <div className="text-2xl font-semibold text-ink">“Move slowly, notice more.”</div>
          <p className="text-sm text-ink/60">
            Carry this phrase into your next meditation.
          </p>
        </Card>
      </div>
    </div>
  );
}
