"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Hand, Grid2X2, Sliders, Upload } from "lucide-react";
import { GameCanvas, type GameCanvasHandle } from "@/components/game/GameCanvas";
import { GameHUD } from "@/components/game/GameHUD";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { useGestureStore } from "@/store/gestureStore";
import { FloatingPuzzlePieces } from "@/components/illustrations/PuzzlePieceSVG";
import { useGameStore } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { generateDefaultImages } from "@/lib/game/imageProcessor";
import { ImageUploader } from "@/components/game/ImageUploader";
import { isStorageConfigured } from "@/lib/storage/cloudStorage";
import type { GridSize, GameMode } from "@/types";

const GRID_SIZES: { label: string; value: GridSize; desc: string }[] = [
  { label: "2×2", value: 2, desc: "4 pieces · Beginner" },
  { label: "3×3", value: 3, desc: "9 pieces · Easy" },
  { label: "4×4", value: 4, desc: "16 pieces · Medium" },
  { label: "5×5", value: 5, desc: "25 pieces · Hard" },
  { label: "6×6", value: 6, desc: "36 pieces · Master" },
];

const GAME_MODES: { label: string; value: GameMode; emoji: string; desc: string }[] = [
  { label: "Classic", value: "classic", emoji: "🎯", desc: "Solve at your own pace" },
  { label: "Time Attack", value: "timeAttack", emoji: "⚡", desc: "Race against the clock" },
  { label: "Zen", value: "zen", emoji: "🧘", desc: "Relax, no pressure" },
  { label: "Daily", value: "daily", emoji: "📅", desc: "Same puzzle every day" },
];

export default function GamePage() {
  const router = useRouter();
  const canvasRef = useRef<GameCanvasHandle>(null);
  const [showSetup, setShowSetup] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [defaultImages, setDefaultImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const gameStore = useGameStore();
  const { settings } = useSettingsStore();
  const { setGamePage } = useGestureStore();

  // Tell global gesture controller to pause while we're on game page
  useEffect(() => {
    setGamePage(true);
    return () => setGamePage(false);
  }, [setGamePage]);

  const loadDefaultImages = useCallback(() => {
    if (defaultImages.length === 0) {
      setDefaultImages(generateDefaultImages());
    }
  }, [defaultImages.length]);

  const handleImageReady = useCallback(
    (url: string) => {
      // url is either a cloud URL or a base64 data URL
      gameStore.setImageBlob(url);
      setSelectedImage(url);
      setShowUploadModal(false);
    },
    [gameStore]
  );

  const handleStartGame = () => {
    const image = selectedImage ?? gameStore.imageBlob;
    if (!image) {
      setShowUploadModal(true);
      loadDefaultImages();
      return;
    }
    gameStore.setImageBlob(image);
    setShowSetup(false);
  };

  const handleRestart = useCallback(() => {
    gameStore.reset();
    gameStore.setGridSize(gameStore.gridSize);
    setShowSetup(false);
    canvasRef.current?.restart();
  }, [gameStore]);

  const handleExit = useCallback(() => {
    gameStore.reset();
    setShowSetup(true);
  }, [gameStore]);

  const imageToUse = selectedImage ?? gameStore.imageBlob;

  if (showSetup) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#050508]">
        {/* Background gradient + vector toys */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />
          <FloatingPuzzlePieces />
        </div>

        <motion.div
          className="w-full max-w-2xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", damping: 20 }}
        >
          {/* Header */}
          <div className="mb-8 text-center">
            <motion.div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-glow"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.1 }}
            >
              <Hand size={30} className="text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-white">Hand Puzzle</h1>
            <p className="mt-2 text-white/50">Configure your game</p>
          </div>

          <div className="space-y-4">
            {/* Image selection */}
            <GlassCard padding="lg">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Upload size={18} className="text-violet-400" />
                  <h3 className="font-semibold text-white">Puzzle Image</h3>
                </div>
                {isStorageConfigured() && (
                  <Badge variant="violet" size="sm">☁ Cloud</Badge>
                )}
              </div>

              {imageToUse ? (
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageToUse} alt="Puzzle" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/70 truncate">
                      {imageToUse.startsWith("http") ? "Cloud image" : "Local image"}
                    </p>
                    <Badge variant="success" size="sm" className="mt-1">Ready</Badge>
                    {imageToUse.startsWith("http") && (
                      <p className="text-[10px] text-white/30 mt-1 truncate font-mono">
                        {imageToUse}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSelectedImage(null); gameStore.setImageBlob(null); }}
                  >
                    Change
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <ImageUploader onImageReady={handleImageReady} />
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-xs text-white/30">or</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={() => { loadDefaultImages(); setShowUploadModal(true); }}
                  >
                    Choose Sample Image
                  </Button>
                </div>
              )}
            </GlassCard>

            {/* Grid size */}
            <GlassCard padding="lg">
              <div className="mb-4 flex items-center gap-2">
                <Grid2X2 size={18} className="text-violet-400" />
                <h3 className="font-semibold text-white">Difficulty</h3>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {GRID_SIZES.map(({ label, value, desc }) => (
                  <button
                    key={value}
                    onClick={() => gameStore.setGridSize(value)}
                    className={`
                      flex flex-col items-center justify-center rounded-xl p-3 border text-center transition-all
                      ${gameStore.gridSize === value
                        ? "bg-violet-600/20 border-violet-500/50 text-white shadow-[0_0_15px_rgba(124,58,237,0.2)]"
                        : "bg-white/[0.04] border-white/10 text-white/60 hover:bg-white/[0.08] hover:text-white"
                      }
                    `}
                  >
                    <span className="text-lg font-bold">{label}</span>
                    <span className="text-[10px] mt-0.5 opacity-60 hidden sm:block">
                      {desc.split(" · ")[1]}
                    </span>
                  </button>
                ))}
              </div>
            </GlassCard>

            {/* Game mode */}
            <GlassCard padding="lg">
              <div className="mb-4 flex items-center gap-2">
                <Sliders size={18} className="text-violet-400" />
                <h3 className="font-semibold text-white">Game Mode</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GAME_MODES.map(({ label, value, emoji, desc }) => (
                  <button
                    key={value}
                    onClick={() => gameStore.setMode(value)}
                    className={`
                      flex items-center gap-3 rounded-xl p-3 border text-left transition-all
                      ${gameStore.mode === value
                        ? "bg-violet-600/20 border-violet-500/50"
                        : "bg-white/[0.04] border-white/10 hover:bg-white/[0.08]"
                      }
                    `}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white">{label}</p>
                      <p className="text-xs text-white/40 truncate">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </GlassCard>

            {/* Start button */}
            <Button
              variant="primary"
              size="xl"
              fullWidth
              onClick={handleStartGame}
              icon={<Hand size={20} />}
            >
              Start with Hand Tracking
            </Button>

            <p className="text-center text-sm text-white/30">
              Camera permission required for hand tracking
            </p>
          </div>
        </motion.div>

        {/* Default image picker modal */}
        <Modal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          title="Choose a Puzzle Image"
          size="lg"
        >
          <div className="grid grid-cols-3 gap-3 mb-4">
            {defaultImages.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setSelectedImage(img);
                  setShowUploadModal(false);
                }}
                className={`
                  aspect-square rounded-xl overflow-hidden border-2 transition-all
                  ${selectedImage === img ? "border-violet-500 shadow-glow" : "border-transparent hover:border-white/30"}
                `}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`Puzzle ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-white/40 mb-3 text-center">Or upload your own</p>
            <ImageUploader
              onImageReady={handleImageReady}
              onCancel={() => setShowUploadModal(false)}
            />
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#050508] overflow-hidden game-area">
      {/* HUD */}
      <div className="flex-shrink-0 p-3">
        <GameHUD
          elapsedTime={gameStore.elapsedTime}
          moves={gameStore.moves}
          progress={gameStore.progress}
          fps={0}
          handDetected={gameStore.status === "playing"}
          gridSize={gameStore.gridSize}
          score={gameStore.score}
          isPaused={gameStore.isPaused}
          showFPS={settings.showFPS}
          onPause={() => {
            if (gameStore.isPaused) gameStore.resume();
            else gameStore.pause();
          }}
          onRestart={handleRestart}
          onExit={handleExit}
          onUpload={() => handleExit()}
        />
      </div>

      {/* Game canvas */}
      <div className="flex-1 relative overflow-hidden mx-3 mb-3 rounded-2xl border border-white/10">
        <AnimatePresence>
          {imageToUse && (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <GameCanvas
                ref={canvasRef}
                imageDataUrl={imageToUse}
                onExit={handleExit}
                onRestart={handleRestart}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
