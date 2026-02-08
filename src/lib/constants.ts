import type { Emotion, MoodLabel } from "@/lib/types";

export const EMOTIONS: Emotion[] = [
  "anxious",
  "stressed",
  "sad",
  "angry",
  "tired",
  "unfocused",
  "calm",
  "happy",
  "grateful",
  "hopeful",
];

export const MOOD_LABELS: { min: number; max: number; label: MoodLabel }[] = [
  { min: 1, max: 2, label: "Very low" },
  { min: 3, max: 3, label: "Low" },
  { min: 4, max: 4, label: "Uneasy" },
  { min: 5, max: 5, label: "Neutral" },
  { min: 6, max: 6, label: "Okay" },
  { min: 7, max: 7, label: "Good" },
  { min: 8, max: 9, label: "Bright" },
  { min: 10, max: 10, label: "Great" },
];

export const MUSIC_TRACKS = [
  {
    id: "none",
    name: "Silence",
    file: "",
  },
  {
    id: "lkoliks",
    name: "Lkoliks Meditation",
    file: "/audio/lkoliks-meditation-music-322801.mp3",
  },
  {
    id: "sigmamusicart",
    name: "Sigma Yoga Relax",
    file: "/audio/sigmamusicart-meditation-yoga-relaxing-music-380330.mp3",
  },
  {
    id: "sountrixaudio",
    name: "Sountrix Ambient",
    file: "/audio/sountrixaudio-meditation-background-434654.mp3",
  },
];

export const DEFAULT_MUSIC_TRACK_ID = "lkoliks";

export const MOOD_EMOJI: Record<MoodLabel, string> = {
  "Very low": "🌧️",
  Low: "🌦️",
  Uneasy: "☁️",
  Neutral: "🌤️",
  Okay: "🌤️",
  Good: "☀️",
  Bright: "🌞",
  Great: "✨",
};
