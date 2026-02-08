"use client";

import Link from "next/link";
import type { Session } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { MOOD_EMOJI } from "@/lib/constants";
import Card from "@/components/Card";
import { getMeditationById } from "@/lib/meditations";
import { useAppStore } from "@/store/useAppStore";

export default function SessionList({ sessions }: { sessions: Session[] }) {
  const deleteSession = useAppStore((state) => state.deleteSession);

  if (sessions.length === 0) {
    return (
      <Card>
        <div className="text-sm text-ink/60">No sessions yet. Start with a check-in.</div>
        <Link
          href="/check-in"
          className="mt-4 inline-flex rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-surface"
        >
          Start check-in
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.map((session) => {
        const meditation = getMeditationById(session.meditationId);
        return (
          <Card key={session.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-ink">
                {meditation?.title ?? "Meditation"}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs uppercase tracking-[0.2em] text-ink/50">
                  {session.duration} min
                </div>
                <button
                  type="button"
                  onClick={() => deleteSession(session.id)}
                  className="rounded-full border border-ink/20 px-2 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:border-red-500 hover:text-red-400"
                  aria-label="Delete session"
                >
                  🗑️
                </button>
              </div>
            </div>
            <div className="text-sm text-ink/60">{formatDateTime(session.createdAt)}</div>
            <div className="flex flex-wrap gap-2 text-xs text-ink/60">
              <span className="rounded-full border border-ink/10 bg-surface/80 px-3 py-1">
                {MOOD_EMOJI[session.pre.label]} Before: {session.pre.label}
              </span>
              {session.post && (
                <span className="rounded-full border border-ink/10 bg-surface/80 px-3 py-1">
                  {MOOD_EMOJI[session.post.label]} After: {session.post.label}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href={`/player/${session.id}`}
                className="rounded-full border border-ink/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70"
              >
                Revisit
              </Link>
              {!session.post && (
                <Link
                  href={`/post-check-in/${session.id}`}
                  className="rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-surface"
                >
                  Finish
                </Link>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
