"use client";

import { useEffect, useCallback } from "react";
import { SoundEngine } from "@/lib/audio/soundEngine";
import { useSettingsStore } from "@/store/settingsStore";

export function useSound() {
  const { settings } = useSettingsStore();

  useEffect(() => {
    SoundEngine.setMasterVolume(settings.audio.masterVolume);
    SoundEngine.setMusicVolume(settings.audio.musicVolume);
    SoundEngine.setSFXVolume(settings.audio.sfxVolume);
    SoundEngine.setMuted(settings.audio.isMuted);
  }, [settings.audio]);

  const play = useCallback(
    (sound: keyof typeof SoundEngine) => {
      if (settings.audio.isMuted || !settings.audio.sfxEnabled) return;
      if (typeof SoundEngine[sound] === "function") {
        (SoundEngine[sound] as () => void)();
      }
    },
    [settings.audio]
  );

  const startAmbient = useCallback(() => {
    if (settings.audio.musicEnabled && !settings.audio.isMuted) {
      SoundEngine.startAmbient();
    }
  }, [settings.audio]);

  const stopAmbient = useCallback(() => {
    SoundEngine.stopAmbient();
  }, []);

  return { play, startAmbient, stopAmbient };
}
