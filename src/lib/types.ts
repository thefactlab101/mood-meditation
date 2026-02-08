export type Emotion =
  | "anxious"
  | "stressed"
  | "sad"
  | "angry"
  | "tired"
  | "unfocused"
  | "calm"
  | "happy"
  | "grateful"
  | "hopeful";

export type MoodLabel =
  | "Very low"
  | "Low"
  | "Uneasy"
  | "Neutral"
  | "Okay"
  | "Good"
  | "Bright"
  | "Great";

export type MoodCheckIn = {
  mood: number;
  label: MoodLabel;
  subMood?: string;
  emotions: Emotion[];
  note?: string;
  timestamp: string;
  quick?: boolean;
};

export type AnimationType = "breathing" | "waves" | "particles";

export type MeditationCue = "inhale" | "exhale" | "hold" | "flow";

export type MeditationStep = {
  id: string;
  label: string;
  seconds: number;
  cue: MeditationCue;
  text: string;
};

export type MeditationSegment = {
  label: string;
  seconds: number;
  lines: string[];
  cue?: MeditationCue;
};

export type MeditationTag =
  | "breath"
  | "grounding"
  | "focus"
  | "release"
  | "gratitude"
  | "sleep"
  | "energy"
  | "calm"
  | "clarity";

export type Meditation = {
  id: string;
  title: string;
  goal: string;
  durations: number[];
  baseDuration: number;
  intro: MeditationSegment;
  steps: MeditationStep[];
  outro: MeditationSegment;
  breathPattern?: {
    inhale: number;
    exhale: number;
    hold?: number;
    holdAfterExhale?: number;
  };
  script: string;
  musicTrackId: string;
  animation: AnimationType;
  targets: Emotion[];
  tags: MeditationTag[];
  moodRange: [number, number];
};

export type Session = {
  id: string;
  meditationId: string;
  createdAt: string;
  pre: MoodCheckIn;
  post?: MoodCheckIn;
  duration: number;
  completedAt?: string;
};

export type Recommendation = {
  meditation: Meditation;
  score: number;
  reasons: string[];
};

export type PlayerSettings = {
  voiceId?: string;
  rate: number;
  pitch: number;
  voiceVolume: number;
  musicVolume: number;
  musicTrackId: string;
};
