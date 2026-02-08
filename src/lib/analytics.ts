import type { Session } from "@/lib/types";
import { getDateKey } from "@/lib/utils";

export function getCompletedSessions(sessions: Session[]) {
  return sessions.filter((session) => session.post && session.completedAt);
}

export function getLast7DaysTrend(sessions: Session[]) {
  const today = new Date();
  const days: { date: string; label: string; mood: number | null }[] = [];

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const label = d.toLocaleDateString(undefined, { weekday: "short" });

    const daySessions = sessions.filter((session) =>
      getDateKey(session.post?.timestamp ?? session.pre.timestamp) === key
    );

    if (daySessions.length === 0) {
      days.push({ date: key, label, mood: null });
      continue;
    }

    const avg =
      daySessions.reduce((sum, session) => {
        const mood = session.post?.mood ?? session.pre.mood;
        return sum + mood;
      }, 0) / daySessions.length;

    days.push({ date: key, label, mood: Number(avg.toFixed(1)) });
  }

  return days;
}

export function getStreak(sessions: Session[]) {
  const completed = getCompletedSessions(sessions);
  if (completed.length === 0) return 0;

  const dates = new Set(completed.map((session) => getDateKey(session.completedAt!)));
  let streak = 0;
  const current = new Date();

  while (true) {
    const key = `${current.getFullYear()}-${current.getMonth() + 1}-${current.getDate()}`;
    if (!dates.has(key)) break;
    streak += 1;
    current.setDate(current.getDate() - 1);
  }

  return streak;
}

export function getTotals(sessions: Session[]) {
  const completed = getCompletedSessions(sessions);
  const minutes = completed.reduce((sum, session) => sum + session.duration, 0);
  return {
    sessionsCompleted: completed.length,
    minutes,
  };
}

export function filterSessionsByEmotion(sessions: Session[], emotions: string[]) {
  if (emotions.length === 0) return sessions;
  return sessions.filter((session) =>
    session.pre.emotions.some((emotion) => emotions.includes(emotion)) ||
    session.post?.emotions.some((emotion) => emotions.includes(emotion))
  );
}
