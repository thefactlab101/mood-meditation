"use client";

import { useEffect } from "react";
import { loadStoredState, saveStoredState } from "@/lib/storage";
import { useAppStore } from "@/store/useAppStore";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      const stored = await loadStoredState();
      if (!mounted) return;
      if (stored) {
        useAppStore.getState().hydrate(stored);
      } else {
        useAppStore.getState().hydrate({});
      }
    };

    hydrate();

    const unsubscribe = useAppStore.subscribe((state) => {
      if (!state.hydrated) return;
      const {
        onboardingComplete,
        remindersEnabled,
        theme,
        sessions,
        draftCheckIn,
        playerSettings,
      } = state;
      saveStoredState({
        onboardingComplete,
        remindersEnabled,
        theme,
        sessions,
        draftCheckIn,
        playerSettings,
      });
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return children;
}
