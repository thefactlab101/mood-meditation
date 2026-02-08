"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import CheckInForm from "@/components/CheckInForm";
import Card from "@/components/Card";
import { useAppStore } from "@/store/useAppStore";
import type { MoodCheckIn } from "@/lib/types";

export default function PostCheckInPage() {
  const params = useParams();
  const sessionId = params?.sessionId as string;
  const sessions = useAppStore((state) => state.sessions);
  const addPostCheckIn = useAppStore((state) => state.addPostCheckIn);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  if (!session) {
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

  const handleSubmit = (checkIn: MoodCheckIn) => {
    addPostCheckIn(session.id, checkIn);
  };

  const delta = session.post ? session.post.mood - session.pre.mood : 0;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Post check-in
        </div>
        <h1 className="mt-4 text-3xl font-semibold text-ink">How do you feel now?</h1>
        <p className="mt-2 text-sm text-ink/60">
          Track your shift with a quick reflection.
        </p>
      </div>

      {!session.post ? (
        <Card>
          <CheckInForm mode="post" onSubmit={handleSubmit} submitLabel="Complete session" />
        </Card>
      ) : (
        <Card className="space-y-4">
          <div className="text-sm text-ink/60">Before vs After</div>
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full border border-ink/10 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70">
              Before: {session.pre.label} ({session.pre.mood})
            </span>
            <span className="rounded-full border border-ink/10 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70">
              After: {session.post.label} ({session.post.mood})
            </span>
            <span className="rounded-full border border-ink/10 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70">
              Delta: {delta > 0 ? `+${delta}` : delta}
            </span>
          </div>
          <Link
            href="/tracker"
            className="inline-flex rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl"
          >
            View tracker
          </Link>
        </Card>
      )}
    </div>
  );
}
