"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Play, Upload, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useRef } from "react";
import { validateImageFile, processImage } from "@/lib/game/imageProcessor";
import { useGameStore } from "@/store/gameStore";
import { FloatingToys, PuzzlePreview } from "@/components/illustrations/FloatingToys";
import { AIHandSVG } from "@/components/illustrations/AIHandSVG";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", damping: 22, stiffness: 160 } },
};

export function Hero() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const gameStore = useGameStore();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) { alert(err); return; }
    try {
      const { dataUrl } = await processImage(file);
      gameStore.setImageBlob(dataUrl);
      router.push("/game");
    } catch {
      alert("Failed to process image.");
    }
  };

  return (
    <section className="relative flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-4 py-24 text-center overflow-hidden">
      {/* Floating vector toys layer */}
      <FloatingToys />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-5xl mx-auto w-full"
      >
        {/* Badge */}
        <motion.div variants={item} className="mb-8 flex justify-center">
          <Badge variant="violet" size="md" pulse>
            <Sparkles size={12} /> AI-Powered · Google MediaPipe
          </Badge>
        </motion.div>

        {/* Main layout: text + illustration */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Text column */}
          <div className="flex-1 text-center lg:text-left">
            <motion.h1
              variants={item}
              className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl leading-[1.08]"
            >
              <span className="text-white">Play Puzzles</span>
              <br />
              <span className="text-white">with Your </span>
              <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Hands
              </span>
            </motion.h1>

            <motion.p
              variants={item}
              className="mb-10 max-w-xl text-lg text-white/55 leading-relaxed sm:text-xl mx-auto lg:mx-0"
            >
              AI-powered hand tracking lets you solve puzzles without
              touching the screen. Pinch to grab, move to drag, release to place.
            </motion.p>

            {/* Gesture hints */}
            <motion.div
              variants={item}
              className="flex flex-wrap justify-center lg:justify-start gap-3 mb-10"
            >
              {[
                { emoji: "👆", label: "Point to hover" },
                { emoji: "🤏", label: "Pinch to click" },
                { emoji: "✋", label: "Open hand to scroll" },
              ].map((g) => (
                <div
                  key={g.label}
                  className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-sm text-white/70"
                >
                  <span className="text-base">{g.emoji}</span>
                  <span>{g.label}</span>
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div
              variants={item}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button
                variant="primary"
                size="xl"
                icon={<Play size={20} />}
                onClick={() => router.push("/game")}
              >
                Start Playing
              </Button>
              <Button
                variant="glass"
                size="xl"
                icon={<Upload size={18} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Image
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleUpload}
              />
            </motion.div>
          </div>

          {/* Illustration column */}
          <motion.div
            variants={item}
            className="flex-shrink-0 flex flex-col items-center gap-8"
          >
            {/* AI Hand */}
            <div className="relative">
              <motion.div
                className="absolute -inset-8 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
                }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              <AIHandSVG size={200} />
            </div>

            {/* Puzzle preview */}
            <div className="relative">
              <PuzzlePreview gridSize={3} />
              <motion.div
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-400"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 3.5 }}
              >
                ✓ Puzzle assembled!
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Stats row */}
        <motion.div
          variants={item}
          className="mt-20 grid grid-cols-3 gap-4 max-w-lg mx-auto"
        >
          {[
            { label: "Hand Landmarks", value: "21" },
            { label: "Max Puzzle Size", value: "6×6" },
            { label: "Target FPS", value: "60" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-bold text-gradient">{s.value}</div>
              <div className="mt-1 text-xs text-white/40">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
