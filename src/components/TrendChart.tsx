"use client";

import type { Session } from "@/lib/types";
import { getLast7DaysTrend } from "@/lib/analytics";

export default function TrendChart({ sessions }: { sessions: Session[] }) {
  const data = getLast7DaysTrend(sessions);
  const width = 320;
  const height = 120;
  const padding = 16;
  const points = data.map((item, index) => {
    const x = padding + (index / (data.length - 1)) * (width - padding * 2);
    const mood = item.mood ?? 5;
    const y = height - padding - ((mood - 1) / 9) * (height - padding * 2);
    return { x, y, mood: item.mood };
  });

  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");

  return (
    <div className="rounded-3xl border border-ink/10 bg-panel/70 p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Last 7 days</div>
        <div className="text-xs text-ink/50">Mood trend</div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-4 h-32 w-full"
        role="img"
        aria-label="Mood trend chart"
      >
        <path d={path} fill="none" stroke="currentColor" strokeWidth={2} className="text-ink" />
        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={point.mood ? 4 : 2}
            className={point.mood ? "fill-ink" : "fill-ink/20"}
          />
        ))}
      </svg>
      <div className="mt-3 flex justify-between text-xs text-ink/50">
        {data.map((item) => (
          <span key={item.date}>{item.label}</span>
        ))}
      </div>
    </div>
  );
}
