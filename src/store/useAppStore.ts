import { create } from "zustand";
import type { MoodCheckIn, PlayerSettings, Session } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { DEFAULT_MUSIC_TRACK_ID } from "@/lib/constants";

const defaultPlayerSettings: PlayerSettings = {
  rate: 0.6,
  pitch: 1,
  voiceVolume: 0.9,
  musicVolume: 1,
  musicTrackId: DEFAULT_MUSIC_TRACK_ID,
};

export type AppState = {
  hydrated: boolean;
  onboardingComplete: boolean;
  remindersEnabled: boolean;
  theme: "light" | "dark";
  sessions: Session[];
  draftCheckIn?: MoodCheckIn;
  playerSettings: PlayerSettings;
  setOnboardingComplete: (value: boolean) => void;
  setRemindersEnabled: (value: boolean) => void;
  toggleTheme: () => void;
  setDraftCheckIn: (checkIn: MoodCheckIn) => void;
  clearDraftCheckIn: () => void;
  createSession: (pre: MoodCheckIn, meditationId: string, duration: number) => string;
  addPostCheckIn: (sessionId: string, post: MoodCheckIn) => void;
  setSessionDuration: (sessionId: string, duration: number) => void;
  updatePlayerSettings: (settings: Partial<PlayerSettings>) => void;
  deleteSession: (sessionId: string) => void;
  hydrate: (state: Partial<AppState>) => void;
};

export const useAppStore = create<AppState>((set) => ({
  hydrated: false,
  onboardingComplete: false,
  remindersEnabled: false,
  theme: "dark",
  sessions: [],
  draftCheckIn: undefined,
  playerSettings: defaultPlayerSettings,
  setOnboardingComplete: (value) => set({ onboardingComplete: value }),
  setRemindersEnabled: (value) => set({ remindersEnabled: value }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
  setDraftCheckIn: (checkIn) => set({ draftCheckIn: checkIn }),
  clearDraftCheckIn: () => set({ draftCheckIn: undefined }),
  createSession: (pre, meditationId, duration) => {
    const id = generateId();
    const session: Session = {
      id,
      meditationId,
      createdAt: new Date().toISOString(),
      pre,
      duration,
    };
    set((state) => ({
      sessions: [session, ...state.sessions],
      draftCheckIn: undefined,
    }));
    return id;
  },
  addPostCheckIn: (sessionId, post) =>
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              post,
              completedAt: new Date().toISOString(),
            }
          : session
      ),
    })),
  setSessionDuration: (sessionId, duration) =>
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.id === sessionId ? { ...session, duration } : session
      ),
    })),
  updatePlayerSettings: (settings) =>
    set((state) => ({
      playerSettings: { ...state.playerSettings, ...settings },
    })),
  deleteSession: (sessionId) =>
    set((state) => ({
      sessions: state.sessions.filter((session) => session.id !== sessionId),
    })),
  hydrate: (state) =>
    set({
      ...state,
      playerSettings: {
        ...defaultPlayerSettings,
        ...(state.playerSettings ?? {}),
      },
      hydrated: true,
    }),
}));
