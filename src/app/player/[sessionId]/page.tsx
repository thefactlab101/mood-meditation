"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Card from "@/components/Card";
import MeditationPlayer from "@/components/MeditationPlayer";
import { useAppStore } from "@/store/useAppStore";
import { getMeditationById } from "@/lib/meditations";

export default function PlayerPage() {
  const params = useParams();
  const sessionId = params?.sessionId as string;
  const sessions = useAppStore((state) => state.sessions);
  const setSessionDuration = useAppStore((state) => state.setSessionDuration);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  const meditation = session ? getMeditationById(session.meditationId) : null;

  if (!session || !meditation) {
    return (
      <Card>
        <div className="text-sm text-ink/60">Session not found.</div>
        <Link
          href="/check-in"
          className="mt-4 inline-flex rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-surface"
        >
          Start a new check-in
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <MeditationPlayer
        session={session}
        meditation={meditation}
        onDurationChange={(duration) => setSessionDuration(session.id, duration)}
      />
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/post-check-in/${session.id}`}
          className="rounded-full bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-surface"
        >
          Finish & reflect
        </Link>
        <Link
          href="/tracker"
          className="rounded-full border border-ink/20 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70"
        >
          View tracker
        </Link>
      </div>
    </div>
  );
}
