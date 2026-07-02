import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppSettings, GridSize, GameMode } from "@/types";

const defaultSettings: AppSettings = {
  theme: "dark",
  language: "en",
  audio: {
    masterVolume: 0.8,
    musicVolume: 0.4,
    sfxVolume: 0.9,
    isMuted: false,
    musicEnabled: true,
    sfxEnabled: true,
  },
  camera: {
    facing: "user",
    resolution: "720p",
    mirrored: true,
    showFeed: true,
  },
  hand: {
    sensitivity: 0.7,
    pinchThreshold: 0.06,
    smoothing: 0.5,
    showLandmarks: false,
    showConnections: false,
    numHands: 1,
  },
  performance: "balanced",
  showFPS: false,
  reducedMotion: false,
  highContrast: false,
  hapticFeedback: true,
  autoStart: false,
  defaultGridSize: 3,
  defaultMode: "classic",
};

interface SettingsStore {
  settings: AppSettings;
  update: (partial: Partial<AppSettings>) => void;
  updateAudio: (partial: Partial<AppSettings["audio"]>) => void;
  updateCamera: (partial: Partial<AppSettings["camera"]>) => void;
  updateHand: (partial: Partial<AppSettings["hand"]>) => void;
  setTheme: (theme: AppSettings["theme"]) => void;
  setLanguage: (lang: AppSettings["language"]) => void;
  setDefaultGridSize: (size: GridSize) => void;
  setDefaultMode: (mode: GameMode) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      update: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),
      updateAudio: (partial) =>
        set((s) => ({
          settings: { ...s.settings, audio: { ...s.settings.audio, ...partial } },
        })),
      updateCamera: (partial) =>
        set((s) => ({
          settings: { ...s.settings, camera: { ...s.settings.camera, ...partial } },
        })),
      updateHand: (partial) =>
        set((s) => ({
          settings: { ...s.settings, hand: { ...s.settings.hand, ...partial } },
        })),
      setTheme: (theme) =>
        set((s) => ({ settings: { ...s.settings, theme } })),
      setLanguage: (language) =>
        set((s) => ({ settings: { ...s.settings, language } })),
      setDefaultGridSize: (defaultGridSize) =>
        set((s) => ({ settings: { ...s.settings, defaultGridSize } })),
      setDefaultMode: (defaultMode) =>
        set((s) => ({ settings: { ...s.settings, defaultMode } })),
      reset: () => set({ settings: defaultSettings }),
    }),
    {
      name: "hand-puzzle-settings",
      version: 1,
    }
  )
);
