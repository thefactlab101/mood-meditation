"use client";

import { useMemo, useState } from "react";
import Card from "@/components/Card";
import StatsCards from "@/components/StatsCards";
import TrendChart from "@/components/TrendChart";
import SessionList from "@/components/SessionList";
import EmotionChips from "@/components/EmotionChips";
import { useAppStore } from "@/store/useAppStore";
import { filterSessionsByEmotion } from "@/lib/analytics";
import type { Emotion } from "@/lib/types";

export default function TrackerPage() {
  const sessions = useAppStore((state) => state.sessions);
  const [filters, setFilters] = useState<Emotion[]>([]);

  const filteredSessions = useMemo(
    () => filterSessionsByEmotion(sessions, filters),
    [sessions, filters]
  );

  return (
    <div className="space-y-8">
      <Card className="space-y-2">
        <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Mood tracker</div>
        <h1 className="text-3xl font-semibold text-ink">Your meditation history</h1>
        <p className="text-sm text-ink/60">
          Track patterns, see your streaks, and notice what supports your mood.
        </p>
      </Card>

      <StatsCards sessions={sessions} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <TrendChart sessions={filteredSessions} />
        <Card>
          <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Filter by emotion</div>
          <div className="mt-4">
            <EmotionChips selected={filters} onChange={setFilters} />
          </div>
        </Card>
      </div>

      <SessionList sessions={filteredSessions} />
    </div>
  );
}
