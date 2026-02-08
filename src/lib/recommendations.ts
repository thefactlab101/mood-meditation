import type { Emotion, MoodCheckIn, Recommendation, Session } from "@/lib/types";
import { MEDITATIONS } from "@/lib/meditations";

const MOOD_BANDS = [
  { key: "low", min: 1, max: 3, label: "low" },
  { key: "mid", min: 4, max: 6, label: "steady" },
  { key: "high", min: 7, max: 10, label: "bright" },
] as const;

const EMOTION_TAGS: Record<Emotion, string[]> = {
  anxious: ["breath", "calm", "grounding"],
  stressed: ["breath", "release", "grounding"],
  sad: ["calm", "grounding", "gratitude"],
  angry: ["release", "breath", "calm"],
  tired: ["sleep", "calm", "release"],
  unfocused: ["focus", "clarity", "breath"],
  calm: ["gratitude", "clarity"],
  happy: ["gratitude", "energy"],
  grateful: ["gratitude", "calm"],
  hopeful: ["energy", "clarity"],
};

const SUBMOOD_TAGS: Record<string, string[]> = {
  Sad: ["calm", "grounding", "gratitude"],
  Lonely: ["grounding", "calm"],
  Empty: ["grounding", "calm"],
  Hopeless: ["grounding", "gratitude"],
  Tired: ["sleep", "calm"],
  Disappointed: ["calm", "grounding"],
  Anxious: ["breath", "calm"],
  Worried: ["breath", "calm"],
  Overwhelmed: ["release", "grounding"],
  Restless: ["breath", "release"],
  "On edge": ["breath", "calm"],
  Uncertain: ["grounding", "clarity"],
  Calm: ["clarity", "gratitude"],
  Content: ["gratitude", "calm"],
  Grounded: ["grounding", "calm"],
  Steady: ["grounding", "calm"],
  Okay: ["clarity", "calm"],
  Quiet: ["calm"],
  Hopeful: ["energy", "clarity"],
  Open: ["clarity", "focus"],
  Focused: ["focus", "clarity"],
  Balanced: ["grounding", "clarity"],
  Encouraged: ["energy", "gratitude"],
  Light: ["energy", "gratitude"],
  Joyful: ["energy", "gratitude"],
  Excited: ["energy"],
  Energized: ["energy"],
  Inspired: ["energy", "clarity"],
  Grateful: ["gratitude"],
  Optimistic: ["gratitude", "energy"],
};

function getBand(mood: number) {
  return MOOD_BANDS.find((band) => mood >= band.min && mood <= band.max) ?? MOOD_BANDS[1];
}

function getRecentMeditationIds(sessions: Session[], max = 3) {
  return sessions
    .slice(0, max)
    .map((session) => session.meditationId);
}

export function scoreMeditation({
  checkIn,
  meditationId,
  timeAvailable,
  sessions,
}: {
  checkIn: MoodCheckIn;
  meditationId: string;
  timeAvailable: number;
  sessions: Session[];
}): Recommendation | null {
  const meditation = MEDITATIONS.find((item) => item.id === meditationId);
  if (!meditation) return null;

  const reasons: string[] = [];
  let score = 0;

  const band = getBand(checkIn.mood);
  const [minMood, maxMood] = meditation.moodRange;
  if (checkIn.mood >= minMood && checkIn.mood <= maxMood) {
    score += 4;
    reasons.push(`Your mood is ${band.label}, and this fits that range`);
  } else {
    score -= 1;
  }

  const emotionMatches = meditation.targets.filter((emotion) => checkIn.emotions.includes(emotion));
  if (emotionMatches.length > 0) {
    score += emotionMatches.length * 4;
    reasons.push(`Targets ${emotionMatches.slice(0, 2).join(" and ")}`);
  }

  const tagMatches = new Set<string>();
  checkIn.emotions.forEach((emotion) => {
    EMOTION_TAGS[emotion]?.forEach((tag) => tagMatches.add(tag));
  });
  if (checkIn.subMood) {
    SUBMOOD_TAGS[checkIn.subMood]?.forEach((tag) => tagMatches.add(tag));
  }
  const tagOverlap = meditation.tags.filter((tag) => tagMatches.has(tag));
  if (tagOverlap.length > 0) {
    score += tagOverlap.length * 2;
    const focus = tagOverlap[0];
    reasons.push(`Focuses on ${focus} support`);
  }

  if (meditation.durations.includes(timeAvailable)) {
    score += 3;
    reasons.push(`Fits your ${timeAvailable}-minute window`);
  } else {
    score -= 2;
  }

  if (checkIn.subMood) {
    reasons.push(`You chose “${checkIn.subMood}”`);
    score += 2;
  }

  const recent = getRecentMeditationIds(sessions);
  if (recent.includes(meditation.id)) {
    score -= 3;
  }

  score += meditation.durations.length * 0.5;

  return { meditation, score, reasons };
}

export function recommendMeditations({
  checkIn,
  timeAvailable,
  sessions,
  limit = 3,
}: {
  checkIn: MoodCheckIn;
  timeAvailable: number;
  sessions: Session[];
  limit?: number;
}): Recommendation[] {
  const results = MEDITATIONS.map((meditation) =>
    scoreMeditation({ checkIn, meditationId: meditation.id, timeAvailable, sessions })
  )
    .filter(Boolean) as Recommendation[];

  return results
    .sort((a, b) => {
      if (b.score === a.score) {
        return a.meditation.title.localeCompare(b.meditation.title);
      }
      return b.score - a.score;
    })
    .slice(0, limit);
}
