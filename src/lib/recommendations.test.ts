import { describe, expect, it } from "vitest";
import { recommendMeditations, scoreMeditation } from "@/lib/recommendations";
import type { MoodCheckIn, Session } from "@/lib/types";

const baseCheckIn: MoodCheckIn = {
  mood: 2,
  label: "Very low",
  emotions: ["anxious"],
  timestamp: new Date().toISOString(),
};

const sessions: Session[] = [
  {
    id: "s1",
    meditationId: "steady-breath",
    createdAt: new Date().toISOString(),
    pre: baseCheckIn,
    duration: 5,
  },
];

describe("recommendation scoring", () => {
  it("prioritizes meditation that matches mood band and emotions", () => {
    const scored = scoreMeditation({
      checkIn: baseCheckIn,
      meditationId: "steady-breath",
      timeAvailable: 5,
      sessions: [],
    });

    expect(scored).toBeTruthy();
    expect(scored?.score).toBeGreaterThan(0);
    expect(scored?.reasons.join(" ")).toMatch(/mood/i);
  });

  it("penalizes recently used meditations", () => {
    const scored = scoreMeditation({
      checkIn: baseCheckIn,
      meditationId: "steady-breath",
      timeAvailable: 5,
      sessions,
    });

    const scoredFresh = scoreMeditation({
      checkIn: baseCheckIn,
      meditationId: "soft-landing",
      timeAvailable: 5,
      sessions,
    });

    expect(scored).toBeTruthy();
    expect(scoredFresh).toBeTruthy();
    expect((scoredFresh?.score ?? 0)).toBeGreaterThan(scored?.score ?? 0);
  });

  it("returns top 3 recommendations", () => {
    const results = recommendMeditations({
      checkIn: baseCheckIn,
      timeAvailable: 5,
      sessions: [],
    });

    expect(results).toHaveLength(3);
  });
});
