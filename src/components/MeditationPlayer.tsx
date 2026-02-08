"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Meditation, MeditationCue, PlayerSettings, Session } from "@/lib/types";
import { MUSIC_TRACKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import BreathingAnimation from "@/components/animations/BreathingAnimation";
import WavesAnimation from "@/components/animations/WavesAnimation";
import ParticlesAnimation from "@/components/animations/ParticlesAnimation";
import { useAppStore } from "@/store/useAppStore";

const TICK_MS = 1000;

type TimelineItem = {
  id: string;
  label: string;
  text: string;
  cue: MeditationCue;
  start: number;
  end: number;
  speak?: boolean;
};

function buildTimeline(meditation: Meditation, duration: number) {
  const targetSeconds = duration * 60;
  let cursor = 0;
  const items: TimelineItem[] = [];

  const addLines = (label: string, cue: MeditationCue, seconds: number, lines: string[]) => {
    const perLine = Math.max(6, Math.round(seconds / lines.length));
    lines.forEach((line, index) => {
      const id = `${label.toLowerCase()}-${index}`;
      const start = cursor;
      const end = cursor + perLine;
      items.push({ id, label, text: line, cue, start, end });
      cursor = end;
    });
  };

  if (meditation.animation === "breathing" && meditation.breathPattern) {
    const introSeconds = meditation.intro.seconds;
    const outroSeconds = meditation.outro.seconds;
    addLines(
      meditation.intro.label,
      meditation.intro.cue ?? "flow",
      introSeconds,
      meditation.intro.lines
    );

    const remaining = Math.max(0, targetSeconds - introSeconds - outroSeconds);
    const inhale = meditation.breathPattern.inhale;
    const exhale = meditation.breathPattern.exhale;
    const hold = meditation.breathPattern.hold ?? 0;
    const holdAfterExhale = meditation.breathPattern.holdAfterExhale ?? 0;
    const cycle = inhale + exhale + hold + holdAfterExhale;
    const cycles = Math.max(1, Math.floor(remaining / cycle));

    const cueText = (type: "inhale" | "exhale" | "hold" | "pause", key: boolean) => {
      if (!key) return type === "pause" ? "Pause" : type === "hold" ? "Hold" : type === "inhale" ? "Inhale" : "Exhale";
      if (type === "inhale") return "Inhale slowly.";
      if (type === "exhale") return "Exhale slowly and fully.";
      if (type === "hold") return "Hold gently.";
      return "Pause for a moment.";
    };

    for (let i = 0; i < cycles; i += 1) {
      const isKey = i % 4 === 0;
      items.push({
        id: `inhale-${i}`,
        label: "Inhale",
        text: cueText("inhale", isKey),
        cue: "inhale",
        start: cursor,
        end: (cursor += inhale),
        speak: isKey,
      });
      if (hold > 0) {
        items.push({
          id: `hold-${i}`,
          label: "Hold",
          text: cueText("hold", isKey),
          cue: "hold",
          start: cursor,
          end: (cursor += hold),
          speak: isKey,
        });
      }
      items.push({
        id: `exhale-${i}`,
        label: "Exhale",
        text: cueText("exhale", isKey),
        cue: "exhale",
        start: cursor,
        end: (cursor += exhale),
        speak: isKey,
      });
      if (holdAfterExhale > 0) {
        items.push({
          id: `pause-${i}`,
          label: "Pause",
          text: cueText("pause", isKey),
          cue: "hold",
          start: cursor,
          end: (cursor += holdAfterExhale),
          speak: isKey,
        });
      }
    }

    const leftover = Math.max(0, remaining - cycles * cycle);
    if (leftover > 0) {
      items.push({
        id: "rest",
        label: "Rest",
        text: "Rest in the breath.",
        cue: "flow",
        start: cursor,
        end: (cursor += leftover),
        speak: true,
      });
    }

    addLines(
      meditation.outro.label,
      meditation.outro.cue ?? "flow",
      outroSeconds,
      meditation.outro.lines
    );

    return { items, totalSeconds: cursor };
  }

  const baseSeconds =
    meditation.intro.seconds +
    meditation.outro.seconds +
    meditation.steps.reduce((sum, step) => sum + step.seconds, 0);
  const ratio = targetSeconds / baseSeconds;

  const addScaledLines = (
    label: string,
    cue: MeditationCue,
    seconds: number,
    lines: string[]
  ) => {
    const scaledSeconds = Math.max(6, Math.round(seconds * ratio));
    addLines(label, cue, scaledSeconds, lines);
  };

  addScaledLines(
    meditation.intro.label,
    meditation.intro.cue ?? "flow",
    meditation.intro.seconds,
    meditation.intro.lines
  );

  meditation.steps.forEach((step) => {
    const scaledSeconds = Math.max(8, Math.round(step.seconds * ratio));
    const start = cursor;
    const end = cursor + scaledSeconds;
    items.push({
      id: step.id,
      label: step.label,
      text:
        scaledSeconds >= 10
          ? `${step.text} For the next ${scaledSeconds} seconds.`
          : step.text,
      cue: step.cue,
      start,
      end,
    });
    cursor = end;
  });

  addScaledLines(
    meditation.outro.label,
    meditation.outro.cue ?? "flow",
    meditation.outro.seconds,
    meditation.outro.lines
  );

  return { items, totalSeconds: cursor };
}

export default function MeditationPlayer({
  session,
  meditation,
  onDurationChange,
}: {
  session: Session;
  meditation: Meditation;
  onDurationChange: (duration: number) => void;
}) {
  const storeSettings = useAppStore((state) => state.playerSettings);
  const updatePlayerSettings = useAppStore((state) => state.updatePlayerSettings);

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const [selectedDuration, setSelectedDuration] = useState(session.duration);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isSpeakingRef = useRef(false);
  const isPlayingRef = useRef(isPlaying);
  const currentIndexRef = useRef(currentIndex);
  const elapsedRef = useRef(elapsed);
  const lastSpokenIndexRef = useRef(-1);
  const hasStartedRef = useRef(false);
  const speechDelayRef = useRef<NodeJS.Timeout | null>(null);
  const speechReadyRef = useRef(false);

  const timeline = useMemo(
    () => buildTimeline(meditation, selectedDuration),
    [meditation, selectedDuration]
  );

  const preferredVoiceNames = useMemo(
    () => ["Samantha", "Victoria", "Moira", "Serena"],
    []
  );
  const preferredVoices = useMemo(() => {
    const matches = preferredVoiceNames
      .flatMap((name) =>
        voices.filter((voice) => voice.name.toLowerCase().includes(name.toLowerCase()))
      )
      .filter(Boolean) as SpeechSynthesisVoice[];
    const unique = Array.from(new Map(matches.map((voice) => [voice.voiceURI, voice])).values());
    // Prefer Enhanced voices when available.
    const enhanced = unique.filter((voice) => voice.name.toLowerCase().includes("enhanced"));
    const standard = unique.filter((voice) => !voice.name.toLowerCase().includes("enhanced"));
    return [...enhanced, ...standard].slice(0, 4);
  }, [voices, preferredVoiceNames]);

  const progress = timeline.totalSeconds > 0 ? elapsed / timeline.totalSeconds : 0;
  const currentItem = timeline.items[Math.min(currentIndex, timeline.items.length - 1)];
  const timeLeft = Math.max(0, timeline.totalSeconds - elapsed);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const applySettings = (next: Partial<PlayerSettings>) => {
    updatePlayerSettings(next);
  };

  const stopSpeech = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    isSpeakingRef.current = false;
  };

  const speakItem = (index: number) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const item = timeline.items[index];
    if (!item) return;
    if (isSpeakingRef.current && lastSpokenIndexRef.current === index) return;
    if (lastSpokenIndexRef.current === index) return;

    if (item.speak === false || !item.text) {
      lastSpokenIndexRef.current = index;
      return;
    }

    lastSpokenIndexRef.current = index;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.text);
    if (storeSettings.voiceId) {
      const voice = voices.find((v) => v.voiceURI === storeSettings.voiceId);
      if (voice) utterance.voice = voice;
    }
    utterance.rate = storeSettings.rate;
    utterance.pitch = storeSettings.pitch;
    utterance.volume = storeSettings.voiceVolume;

    utterance.onstart = () => {
      isSpeakingRef.current = true;
      setCurrentIndex(index);
    };

    utterance.onend = () => {
      isSpeakingRef.current = false;
    };

    utterance.onerror = () => {
      isSpeakingRef.current = false;
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const startAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.volume = storeSettings.musicVolume;
    audioRef.current.loop = true;
    audioRef.current.src =
      MUSIC_TRACKS.find((track) => track.id === storeSettings.musicTrackId)?.file ?? "";
    if (audioRef.current.src) {
      audioRef.current.play().catch(() => undefined);
    }
  };

  const pauseAll = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (speechDelayRef.current) clearTimeout(speechDelayRef.current);
    speechReadyRef.current = false;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) audioRef.current.pause();
  };

  const resumeAll = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      if (!window.speechSynthesis.speaking) {
        lastSpokenIndexRef.current = Math.min(
          lastSpokenIndexRef.current,
          currentIndexRef.current - 1
        );
      }
    }
    startAudio();
  };

  const handlePlayToggle = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    setElapsed(0);
    setCurrentIndex(0);
    lastSpokenIndexRef.current = -1;
    hasStartedRef.current = false;
    setShowSummary(false);
    stopSpeech();
    setIsPlaying(true);
  };

  const handleDurationChange = (value: number) => {
    const currentTotal = timeline.totalSeconds || 1;
    const progressRatio = Math.min(1, Math.max(0, elapsedRef.current / currentTotal));
    const nextTimeline = buildTimeline(meditation, value);
    const nextElapsed = Math.round(progressRatio * nextTimeline.totalSeconds);

    setSelectedDuration(value);
    setElapsed(nextElapsed);
    setCurrentIndex(0);
    lastSpokenIndexRef.current = currentIndexRef.current;
    setShowSummary(false);
    onDurationChange(value);
  };

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    if (!showOptions) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    setVoices(window.speechSynthesis.getVoices());
  }, [showOptions]);

  useEffect(() => {
    if (voices.length === 0) return;
    if (storeSettings.voiceId) return;
    const match = preferredVoices[0];
    if (match) {
      applySettings({ voiceId: match.voiceURI });
    }
  }, [voices, storeSettings.voiceId, preferredVoices]);

  useEffect(() => {
    if (!isPlaying) {
      pauseAll();
      hasStartedRef.current = false;
      return;
    }

    if (elapsedRef.current === 0 && !hasStartedRef.current) {
      lastSpokenIndexRef.current = -1;
      hasStartedRef.current = true;
      speechReadyRef.current = false;
      if (speechDelayRef.current) clearTimeout(speechDelayRef.current);
      speechDelayRef.current = setTimeout(() => {
        speechReadyRef.current = true;
        const index = timeline.items.findIndex(
          (item) => elapsedRef.current >= item.start && elapsedRef.current < item.end
        );
        if (index >= 0) {
          speakItem(index);
        }
      }, 5000);
    } else {
      resumeAll();
    }

    timerRef.current = setInterval(() => {
      setElapsed((prev) => Math.min(prev + 1, timeline.totalSeconds));
    }, TICK_MS);

    startAudio();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (speechDelayRef.current) clearTimeout(speechDelayRef.current);
    };
  }, [isPlaying, timeline.totalSeconds]);

  useEffect(() => {
    const index = timeline.items.findIndex(
      (item) => elapsed >= item.start && elapsed < item.end
    );
    if (index >= 0 && index !== currentIndex) {
      setCurrentIndex(index);
    }

    if (isPlaying && index >= 0 && index > lastSpokenIndexRef.current) {
      if (speechReadyRef.current) {
        speakItem(index);
      }
    }

    if (elapsed >= timeline.totalSeconds && timeline.totalSeconds > 0) {
      setIsPlaying(false);
      stopSpeech();
      if (audioRef.current) audioRef.current.pause();
      hasStartedRef.current = false;
      speechReadyRef.current = false;
      if (speechDelayRef.current) clearTimeout(speechDelayRef.current);
      setShowSummary(true);
    }
  }, [elapsed, timeline, currentIndex, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = storeSettings.musicVolume;
    }
  }, [storeSettings.musicVolume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src =
        MUSIC_TRACKS.find((track) => track.id === storeSettings.musicTrackId)?.file ?? "";
      if (isPlaying) {
        startAudio();
      }
    }
  }, [storeSettings.musicTrackId, isPlaying]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (timerRef.current) clearInterval(timerRef.current);
      if (speechDelayRef.current) clearTimeout(speechDelayRef.current);
      speechReadyRef.current = false;
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const animation = () => {
    if (meditation.animation === "breathing") {
      return (
        <BreathingAnimation
          phase={currentItem?.cue ?? "flow"}
          progress={progress}
        />
      );
    }
    if (meditation.animation === "waves") {
      return <WavesAnimation progress={progress} />;
    }
    return <ParticlesAnimation progress={progress} />;
  };

  const delta = session.post ? session.post.mood - session.pre.mood : null;

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            {meditation.animation} session
          </div>
          <h1 className="mt-4 text-3xl font-semibold text-ink">{meditation.title}</h1>
          <p className="mt-2 text-sm text-ink/60">{meditation.goal}</p>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-panel p-6 shadow-[var(--shadow)]">
          <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-accent-2/10 p-6 text-center">
            <div className="text-5xl font-semibold text-accent">{formatTime(timeLeft)}</div>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={handlePlayToggle}
                className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-accent shadow-lg transition hover:shadow-xl"
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-accent shadow-lg transition hover:shadow-xl dark:bg-white/10 dark:text-white"
                style={{ color: "var(--accent)" }}
              >
                Restart
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-ink/10 bg-surface px-4 py-4">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Current focus</div>
            <motion.div
              key={currentItem?.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-lg font-semibold text-ink"
            >
              {currentItem?.label}
            </motion.div>
            <p className="mt-2 text-sm text-ink/60">
              {currentItem?.text || currentItem?.label}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
            <span>{Math.round(progress * 100)}% complete</span>
            <span className="h-1 w-1 rounded-full bg-ink/30" />
            <label className="flex items-center gap-2">
              <span>Duration</span>
              <select
                value={selectedDuration}
                onChange={(event) => handleDurationChange(Number(event.target.value))}
                className="rounded-full border border-ink/20 bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]"
              >
                {meditation.durations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration} min
                  </option>
                ))}
              </select>
            </label>
              {MUSIC_TRACKS.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    applySettings({
                      musicTrackId:
                        storeSettings.musicTrackId === "none" ? MUSIC_TRACKS[1].id : "none",
                    })
                  }
                  className="rounded-full border border-ink/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70 dark:border-white/20 dark:text-white"
                  style={{ color: "var(--ink)", borderColor: "rgba(31,36,48,0.2)" }}
                >
                  {storeSettings.musicTrackId === "none" ? "Ambient on" : "Ambient off"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowOptions(true)}
                className="rounded-full border border-ink/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70 dark:border-white/20 dark:text-white"
                style={{ color: "var(--ink)", borderColor: "rgba(31,36,48,0.2)" }}
              >
                Options
              </button>
          </div>
        </div>
      </div>

      {showSummary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-xl rounded-3xl border border-ink/10 bg-panel p-6 shadow-[var(--shadow)]">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Session summary</div>
            <div className="mt-3 text-2xl font-semibold text-ink">Nice work.</div>
            <div className="mt-4 grid gap-3 text-sm text-ink/70">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-ink/10 bg-surface px-3 py-1">
                  Pre: {session.pre.label} ({session.pre.mood})
                </span>
                {session.post ? (
                  <span className="rounded-full border border-ink/10 bg-surface px-3 py-1">
                    Post: {session.post.label} ({session.post.mood})
                  </span>
                ) : (
                  <span className="rounded-full border border-ink/10 bg-surface px-3 py-1">
                    Post: not recorded
                  </span>
                )}
                <span className="rounded-full border border-ink/10 bg-surface px-3 py-1">
                  Delta: {delta === null ? "-" : delta > 0 ? `+${delta}` : delta}
                </span>
                <span className="rounded-full border border-ink/10 bg-surface px-3 py-1">
                  Duration: {selectedDuration} min
                </span>
              </div>
              <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Selected emotions</div>
              <div className="flex flex-wrap gap-2">
                {session.pre.emotions.length > 0 ? (
                  session.pre.emotions.map((emotion) => (
                    <span
                      key={emotion}
                      className="rounded-full border border-ink/10 bg-surface px-3 py-1 text-xs uppercase tracking-[0.18em]"
                    >
                      {emotion}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-ink/50">No emotions selected.</span>
                )}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {!session.post && (
                <Link
                  href={`/post-check-in/${session.id}`}
                  className="rounded-full bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-surface"
                >
                  Add post check-in
                </Link>
              )}
              <button
                type="button"
                onClick={() => setShowSummary(false)}
                className="rounded-full border border-ink/20 px-5 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showOptions && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-xl rounded-3xl border border-ink/10 bg-panel p-6 shadow-[var(--shadow)]">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/60">Options</div>
            <div className="mt-4 space-y-4 text-sm text-ink/70">
              <label className="flex items-center justify-between gap-3">
                <span>Voice (Top 4)</span>
                <select
                  value={storeSettings.voiceId ?? ""}
                  onChange={(event) => applySettings({ voiceId: event.target.value || undefined })}
                  className="rounded-full border border-ink/20 bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]"
                >
                  <option value="">Default</option>
                  {(preferredVoices.length > 0 ? preferredVoices : voices)
                    .slice(0, 4)
                    .map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name}
                      </option>
                    ))}
                </select>
              </label>
              {voices.length === 0 && (
                <div className="text-xs text-ink/50">
                  No voices detected yet. Press Play once, then reopen Options.
                </div>
              )}
              <label className="flex items-center justify-between gap-3">
                <span>Speed</span>
                <input
                  type="range"
                  min={0.8}
                  max={1.2}
                  step={0.05}
                  value={storeSettings.rate}
                  onChange={(event) => applySettings({ rate: Number(event.target.value) })}
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Pitch</span>
                <input
                  type="range"
                  min={0.8}
                  max={1.2}
                  step={0.05}
                  value={storeSettings.pitch}
                  onChange={(event) => applySettings({ pitch: Number(event.target.value) })}
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Voice volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={storeSettings.voiceVolume}
                  onChange={(event) => applySettings({ voiceVolume: Number(event.target.value) })}
                />
              </label>
              {MUSIC_TRACKS.length > 1 ? (
                <>
                  <label className="flex items-center justify-between gap-3">
                    <span>Music volume</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={storeSettings.musicVolume}
                      onChange={(event) => applySettings({ musicVolume: Number(event.target.value) })}
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span>Music</span>
                    <select
                      value={storeSettings.musicTrackId}
                      onChange={(event) => applySettings({ musicTrackId: event.target.value })}
                      className="rounded-full border border-ink/20 bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]"
                    >
                      {MUSIC_TRACKS.map((track) => (
                        <option key={track.id} value={track.id}>
                          {track.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ) : (
                <div className="text-xs uppercase tracking-[0.18em] text-ink/50">
                  No ambient audio installed.
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowOptions(false)}
                className="rounded-full border border-ink/20 px-5 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <audio ref={audioRef} />
    </div>
  );
}
