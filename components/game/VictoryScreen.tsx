"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Clock, Move, Share2, RotateCcw, Home, ChevronRight } from "lucide-react";
import confetti from "canvas-confetti";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatTime, formatScore } from "@/lib/utils";
import { calculateStars } from "@/lib/game/puzzle";
import type { GridSize } from "@/types";
import { shareScoreToTelegram, isTelegramMiniApp } from "@/lib/telegram/sdk";

interface VictoryScreenProps {
  time: number;
  moves: number;
  score: number;
  gridSize: GridSize;
  onPlayAgain: () => void;
  onHome: () => void;
  onLeaderboard: () => void;
  unlockedAchievements?: Array<{ title: string; icon: string }>;
}

export function VictoryScreen({
  time,
  moves,
  score,
  gridSize,
  onPlayAgain,
  onHome,
  onLeaderboard,
  unlockedAchievements = [],
}: VictoryScreenProps) {
  const stars = calculateStars(time, moves, gridSize);
  const isTG = isTelegramMiniApp();

  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ["#7c3aed", "#3b82f6", "#ec4899", "#f59e0b", "#10b981"];

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const handleShare = () => {
    if (isTG) {
      shareScoreToTelegram(score, moves, gridSize);
    } else if (navigator.share) {
      navigator.share({
        title: "Hand Puzzle",
        text: `I solved a ${gridSize}x${gridSize} puzzle in ${formatTime(time)} with ${moves} moves! Score: ${formatScore(score)}`,
        url: window.location.origin,
      });
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-md"
        initial={{ scale: 0.7, y: 60 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
      >
        <GlassCard padding="xl" glow className="text-center">
          {/* Trophy */}
          <motion.div
            className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_40px_rgba(251,191,36,0.5)]"
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: [0, -10, 10, 0] }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <Trophy size={48} className="text-white" />
          </motion.div>

          <motion.h1
            className="text-3xl font-bold text-white mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Puzzle Complete!
          </motion.h1>
          <motion.p
            className="text-white/60 mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Brilliant! You solved the {gridSize}×{gridSize} puzzle.
          </motion.p>

          {/* Stars */}
          <motion.div
            className="flex justify-center gap-3 mb-6"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: "spring" }}
          >
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={36}
                className={s <= stars ? "text-amber-400 fill-amber-400" : "text-white/20"}
              />
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-3 gap-3 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <StatCard icon={<Clock size={18} />} label="Time" value={formatTime(time)} />
            <StatCard icon={<Move size={18} />} label="Moves" value={String(moves)} />
            <StatCard
              icon={<Trophy size={18} />}
              label="Score"
              value={formatScore(score)}
              accent
            />
          </motion.div>

          {/* Achievements */}
          {unlockedAchievements.length > 0 && (
            <motion.div
              className="mb-6 rounded-2xl bg-violet-500/10 border border-violet-500/20 p-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <p className="text-xs text-violet-400 font-semibold mb-2 uppercase tracking-wider">
                Achievement Unlocked!
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {unlockedAchievements.map((a) => (
                  <Badge key={a.title} variant="violet">
                    {a.icon} {a.title}
                  </Badge>
                ))}
              </div>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            className="flex flex-col gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Button variant="primary" size="lg" fullWidth onClick={onPlayAgain} icon={<RotateCcw size={18} />}>
              Play Again
            </Button>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="glass" size="sm" onClick={onLeaderboard} icon={<ChevronRight size={14} />}>
                Ranks
              </Button>
              <Button variant="glass" size="sm" onClick={handleShare} icon={<Share2 size={14} />}>
                Share
              </Button>
              <Button variant="glass" size="sm" onClick={onHome} icon={<Home size={14} />}>
                Home
              </Button>
            </div>
          </motion.div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-3 ${
        accent
          ? "bg-violet-500/20 border border-violet-500/30"
          : "bg-white/5 border border-white/10"
      }`}
    >
      <div className={`mb-1 ${accent ? "text-violet-400" : "text-white/40"}`}>{icon}</div>
      <div className={`text-lg font-bold ${accent ? "text-violet-300" : "text-white"}`}>
        {value}
      </div>
      <div className="text-xs text-white/40">{label}</div>
    </div>
  );
}
