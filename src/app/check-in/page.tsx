"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CheckInForm from "@/components/CheckInForm";
import type { MoodCheckIn } from "@/lib/types";
import { recommendMeditations } from "@/lib/recommendations";
import { useAppStore } from "@/store/useAppStore";
import { MEDITATIONS } from "@/lib/meditations";

export default function CheckInPage() {
  const router = useRouter();
  const setDraftCheckIn = useAppStore((state) => state.setDraftCheckIn);
  const draftCheckIn = useAppStore((state) => state.draftCheckIn);
  const createSession = useAppStore((state) => state.createSession);
  const sessions = useAppStore((state) => state.sessions);
  const [timeAvailable, setTimeAvailable] = useState(5);

  const handleSubmit = (checkIn: MoodCheckIn) => {
    setDraftCheckIn(checkIn);
    const [top] = recommendMeditations({
      checkIn,
      timeAvailable,
      sessions,
      limit: 1,
    });
    const meditationId = top?.meditation.id ?? MEDITATIONS[0]?.id;
    if (!meditationId) return;
    const meditation = MEDITATIONS.find((item) => item.id === meditationId);
    const duration = meditation?.durations.includes(timeAvailable)
      ? timeAvailable
      : meditation?.baseDuration ?? 5;
    const sessionId = createSession(checkIn, meditationId, duration);
    router.push(`/player/${sessionId}`);
  };

  return (
    <div className="space-y-8">
      <CheckInForm
        mode="pre"
        onSubmit={handleSubmit}
        defaultValues={draftCheckIn ?? undefined}
        timeAvailable={timeAvailable}
        onTimeChange={setTimeAvailable}
      />
    </div>
  );
}
