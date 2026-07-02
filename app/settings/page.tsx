"use client";

import { motion } from "framer-motion";
import { Settings, Camera, Hand, Volume2, Palette, Gamepad2, RotateCcw } from "lucide-react";
import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Toggle, Slider } from "@/components/ui/Toggle";
import { useSettingsStore } from "@/store/settingsStore";
import { AnimatedBackground } from "@/components/home/AnimatedBackground";
import type { CameraFacing, CameraResolution, Language, Theme, GridSize } from "@/types";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-white/[0.07]">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600/20 text-violet-400">
        {icon}
      </div>
      <h2 className="text-base font-semibold text-white">{title}</h2>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateCamera, updateHand, updateAudio, update, setLanguage, setTheme, reset } =
    useSettingsStore();

  const RadioGroup = <T extends string>({
    value,
    options,
    onChange,
  }: {
    value: T;
    options: { label: string; value: T }[];
    onChange: (v: T) => void;
  }) => (
    <div className="flex gap-2 flex-wrap">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${
            value === o.value
              ? "bg-violet-600/25 border-violet-500/50 text-violet-300"
              : "bg-white/[0.04] border-white/10 text-white/60 hover:text-white hover:bg-white/[0.08]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <AnimatedBackground />
      <Navigation />

      <main className="min-h-screen pt-24 px-4 pb-16">
        <div className="mx-auto max-w-2xl">
          <motion.div
            className="mb-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-glow">
              <Settings size={28} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Settings</h1>
            <p className="mt-2 text-white/50">Customize your experience</p>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
            {/* Camera */}
            <motion.div variants={item}>
              <GlassCard padding="lg">
                <SectionHeader icon={<Camera size={16} />} title="Camera" />
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-white mb-2">Facing</p>
                    <RadioGroup<CameraFacing>
                      value={settings.camera.facing}
                      options={[
                        { label: "Front Camera", value: "user" },
                        { label: "Rear Camera", value: "environment" },
                      ]}
                      onChange={(facing) => updateCamera({ facing })}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white mb-2">Resolution</p>
                    <RadioGroup<CameraResolution>
                      value={settings.camera.resolution}
                      options={[
                        { label: "Auto", value: "auto" },
                        { label: "720p", value: "720p" },
                        { label: "1080p", value: "1080p" },
                      ]}
                      onChange={(resolution) => updateCamera({ resolution })}
                    />
                  </div>
                  <Toggle
                    checked={settings.camera.mirrored}
                    onChange={(v) => updateCamera({ mirrored: v })}
                    label="Mirror Camera"
                    description="Flip front camera horizontally"
                  />
                  <Toggle
                    checked={settings.camera.showFeed}
                    onChange={(v) => updateCamera({ showFeed: v })}
                    label="Show Camera Feed"
                    description="Display camera in game background"
                  />
                </div>
              </GlassCard>
            </motion.div>

            {/* Hand Tracking */}
            <motion.div variants={item}>
              <GlassCard padding="lg">
                <SectionHeader icon={<Hand size={16} />} title="Hand Tracking" />
                <div className="space-y-5">
                  <Slider
                    label="Sensitivity"
                    value={settings.hand.sensitivity}
                    onChange={(v) => updateHand({ sensitivity: v })}
                    min={0.2}
                    max={1}
                  />
                  <Slider
                    label="Pinch Threshold"
                    value={settings.hand.pinchThreshold}
                    onChange={(v) => updateHand({ pinchThreshold: v })}
                    min={0.03}
                    max={0.12}
                    formatValue={(v) => `${Math.round(v * 1000)}mm`}
                  />
                  <Slider
                    label="Cursor Smoothing"
                    value={settings.hand.smoothing}
                    onChange={(v) => updateHand({ smoothing: v })}
                  />
                  <Toggle
                    checked={settings.hand.showLandmarks}
                    onChange={(v) => updateHand({ showLandmarks: v })}
                    label="Show Hand Skeleton"
                    description="Display hand landmark overlay"
                  />
                  <div>
                    <p className="text-sm font-medium text-white mb-2">Tracked Hands</p>
                    <RadioGroup<"1" | "2">
                      value={String(settings.hand.numHands) as "1" | "2"}
                      options={[
                        { label: "1 Hand", value: "1" },
                        { label: "2 Hands", value: "2" },
                      ]}
                      onChange={(v) =>
                        updateHand({ numHands: parseInt(v) as 1 | 2 })
                      }
                    />
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            {/* Audio */}
            <motion.div variants={item}>
              <GlassCard padding="lg">
                <SectionHeader icon={<Volume2 size={16} />} title="Audio" />
                <div className="space-y-5">
                  <Toggle
                    checked={settings.audio.isMuted}
                    onChange={(v) => updateAudio({ isMuted: v })}
                    label="Mute All"
                  />
                  <Slider
                    label="Master Volume"
                    value={settings.audio.masterVolume}
                    onChange={(v) => updateAudio({ masterVolume: v })}
                  />
                  <Toggle
                    checked={settings.audio.musicEnabled}
                    onChange={(v) => updateAudio({ musicEnabled: v })}
                    label="Ambient Music"
                  />
                  <Slider
                    label="Music Volume"
                    value={settings.audio.musicVolume}
                    onChange={(v) => updateAudio({ musicVolume: v })}
                  />
                  <Toggle
                    checked={settings.audio.sfxEnabled}
                    onChange={(v) => updateAudio({ sfxEnabled: v })}
                    label="Sound Effects"
                  />
                  <Slider
                    label="SFX Volume"
                    value={settings.audio.sfxVolume}
                    onChange={(v) => updateAudio({ sfxVolume: v })}
                  />
                </div>
              </GlassCard>
            </motion.div>

            {/* Appearance */}
            <motion.div variants={item}>
              <GlassCard padding="lg">
                <SectionHeader icon={<Palette size={16} />} title="Appearance" />
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-white mb-2">Language</p>
                    <RadioGroup<Language>
                      value={settings.language}
                      options={[
                        { label: "English", value: "en" },
                        { label: "Русский", value: "ru" },
                        { label: "O'zbek", value: "uz" },
                      ]}
                      onChange={(l) => setLanguage(l)}
                    />
                  </div>
                  <Toggle
                    checked={settings.showFPS}
                    onChange={(v) => update({ showFPS: v })}
                    label="Show FPS Counter"
                  />
                  <Toggle
                    checked={settings.reducedMotion}
                    onChange={(v) => update({ reducedMotion: v })}
                    label="Reduced Motion"
                    description="Minimize animations for accessibility"
                  />
                  <Toggle
                    checked={settings.highContrast}
                    onChange={(v) => update({ highContrast: v })}
                    label="High Contrast"
                    description="Improve visibility of puzzle pieces"
                  />
                </div>
              </GlassCard>
            </motion.div>

            {/* Game Defaults */}
            <motion.div variants={item}>
              <GlassCard padding="lg">
                <SectionHeader icon={<Gamepad2 size={16} />} title="Game Defaults" />
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-white mb-2">Default Grid Size</p>
                    <RadioGroup<string>
                      value={String(settings.defaultGridSize)}
                      options={["2", "3", "4", "5", "6"].map((v) => ({
                        label: `${v}×${v}`,
                        value: v,
                      }))}
                      onChange={(v) => update({ defaultGridSize: parseInt(v) as GridSize })}
                    />
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            {/* Reset */}
            <motion.div variants={item}>
              <Button
                variant="danger"
                size="md"
                fullWidth
                icon={<RotateCcw size={16} />}
                onClick={() => {
                  if (confirm("Reset all settings to defaults?")) reset();
                }}
              >
                Reset to Defaults
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </main>
    </>
  );
}
