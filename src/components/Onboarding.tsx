"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import Card from "@/components/Card";
import { useAppStore } from "@/store/useAppStore";

const steps = [
  {
    title: "Find your calm in minutes.",
    copy:
      "A quick check-in leads to a meditation that fits your mood right now.",
  },
  {
    title: "Personalized, not overwhelming.",
    copy:
      "We keep setup light and guide you with small, focused steps.",
  },
  {
    title: "Private by default.",
    copy:
      "Your data stays on this device. No account required.",
  },
];

export default function Onboarding() {
  const setOnboardingComplete = useAppStore((state) => state.setOnboardingComplete);
  const remindersEnabled = useAppStore((state) => state.remindersEnabled);
  const setRemindersEnabled = useAppStore((state) => state.setRemindersEnabled);
  const [step, setStep] = useState(0);

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-2 text-white shadow-lg">
            MM
          </div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
            Step {step + 1} of {steps.length}
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-ink">{current.title}</h1>
            <p className="mt-3 text-sm text-ink/60">{current.copy}</p>
          </div>
          <div className="flex justify-center gap-2">
            {steps.map((_, index) => (
              <span
                key={index}
                className={`h-2 w-2 rounded-full ${
                  index === step ? "bg-accent" : "bg-ink/20"
                }`}
              />
            ))}
          </div>

          <div className="rounded-2xl border border-ink/10 bg-surface px-4 py-3 text-xs uppercase tracking-[0.18em] text-ink/60">
            Privacy note: your data stays on this device.
          </div>

          <div className="rounded-2xl border border-ink/10 bg-surface px-4 py-3 text-xs uppercase tracking-[0.18em] text-ink/60">
            Daily reminders coming soon.
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((prev) => Math.max(prev - 1, 0))}
                className="rounded-xl border border-ink/20 px-5 py-2 text-sm font-semibold text-ink/70 dark:border-white/20 dark:text-white"
              >
                Back
              </button>
            )}
            {!isLast ? (
              <button
                type="button"
                onClick={() => setStep((prev) => Math.min(prev + 1, steps.length - 1))}
                className="btn-primary"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOnboardingComplete(true)}
                className="btn-primary"
              >
                Continue
              </button>
            )}
            <Link
              href="/check-in"
              className="rounded-xl border border-ink/20 px-6 py-3 text-sm font-semibold text-ink/70 dark:border-white/20 dark:text-white"
            >
              Jump in
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
