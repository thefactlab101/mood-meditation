import { get, set } from "idb-keyval";
import type { Session, MoodCheckIn, PlayerSettings } from "@/lib/types";

const STORAGE_KEY = "mood-meditation:v1";

export type StoredState = {
  onboardingComplete: boolean;
  remindersEnabled: boolean;
  theme: "light" | "dark";
  sessions: Session[];
  draftCheckIn?: MoodCheckIn;
  playerSettings?: PlayerSettings;
};

export async function loadStoredState(): Promise<StoredState | null> {
  if (typeof window === "undefined") return null;

  try {
    const fromIdb = await get(STORAGE_KEY);
    if (fromIdb) return fromIdb as StoredState;
  } catch {
    // Ignore IDB failures and fall back to localStorage.
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredState;
  } catch {
    return null;
  }
}

export async function saveStoredState(state: StoredState) {
  if (typeof window === "undefined") return;

  try {
    await set(STORAGE_KEY, state);
  } catch {
    // Ignore IDB failures and fall back to localStorage.
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore localStorage failures.
  }
}
