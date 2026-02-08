"use client";

import type { Session } from "@/lib/types";
import { getStreak, getTotals } from "@/lib/analytics";
import Card from "@/components/Card";

export default function StatsCards({ sessions }: { sessions: Session[] }) {
  const streak = getStreak(sessions);
  const totals = getTotals(sessions);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <div className="text-xs uppercase tracking-[0.2em] text-ink/50">Streak</div>
        <div className="mt-3 text-3xl font-semibold text-ink">{streak} days</div>
      </Card>
      <Card>
        <div className="text-xs uppercase tracking-[0.2em] text-ink/50">Sessions</div>
        <div className="mt-3 text-3xl font-semibold text-ink">{totals.sessionsCompleted}</div>
      </Card>
      <Card>
        <div className="text-xs uppercase tracking-[0.2em] text-ink/50">Minutes</div>
        <div className="mt-3 text-3xl font-semibold text-ink">{totals.minutes}</div>
      </Card>
    </div>
  );
}
