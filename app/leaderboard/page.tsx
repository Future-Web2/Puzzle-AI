"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Star, Clock, Move, User } from "lucide-react";
import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import { useLeaderboardStore } from "@/store/leaderboardStore";
import { formatTime, formatScore } from "@/lib/utils";
import { AnimatedBackground } from "@/components/home/AnimatedBackground";

export default function LeaderboardPage() {
  const { entries, profile, getTopEntries } = useLeaderboardStore();
  const topEntries = getTopEntries(20);

  const rankMedal = (rank: number) => {
    if (rank === 1) return <Trophy size={18} className="text-amber-400" />;
    if (rank === 2) return <Medal size={18} className="text-slate-300" />;
    if (rank === 3) return <Medal size={18} className="text-amber-600" />;
    return <span className="text-sm font-bold text-white/40">{rank}</span>;
  };

  return (
    <>
      <AnimatedBackground />
      <Navigation />

      <main className="min-h-screen pt-24 px-4 pb-16">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <motion.div
            className="mb-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_30px_rgba(251,191,36,0.4)]">
              <Trophy size={28} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Leaderboard</h1>
            <p className="mt-2 text-white/50">Top puzzle solvers</p>
          </motion.div>

          {/* Your stats */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard padding="lg" glow glowColor="rgba(124,58,237,0.2)">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600">
                  <User size={24} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white text-lg">{profile.username}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-white/40">{profile.totalWins} wins</span>
                    <span className="text-xs text-white/40">
                      Best: {profile.bestTime === Infinity ? "–" : formatTime(profile.bestTime)}
                    </span>
                    <span className="text-xs text-white/40">
                      Top score: {formatScore(profile.bestScore)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className={
                        s <= Math.min(3, Math.floor(profile.totalWins / 10))
                          ? "text-amber-400 fill-amber-400"
                          : "text-white/20"
                      }
                    />
                  ))}
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Achievements */}
          {profile.achievements.filter((a) => a.unlockedAt).length > 0 && (
            <motion.div
              className="mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
                Achievements
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.achievements
                  .filter((a) => a.unlockedAt)
                  .map((a) => (
                    <Badge key={a.id} variant="violet" size="md">
                      {a.icon} {a.title}
                    </Badge>
                  ))}
              </div>
            </motion.div>
          )}

          {/* Leaderboard table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassCard padding="none">
              {topEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Trophy size={40} className="text-white/20 mb-4" />
                  <p className="text-white/40 text-lg font-medium">No scores yet</p>
                  <p className="text-white/30 text-sm mt-1">Be the first to complete a puzzle!</p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {/* Header */}
                  <div className="grid grid-cols-[40px_1fr_100px_80px_80px] gap-4 px-5 py-3 text-xs font-semibold text-white/30 uppercase tracking-wider">
                    <span>#</span>
                    <span>Player</span>
                    <span>Score</span>
                    <span>Time</span>
                    <span>Moves</span>
                  </div>

                  {topEntries.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      className="grid grid-cols-[40px_1fr_100px_80px_80px] gap-4 items-center px-5 py-4 hover:bg-white/[0.03] transition-colors"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * i }}
                    >
                      <div className="flex h-8 w-8 items-center justify-center">
                        {rankMedal(i + 1)}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{entry.username}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-white/30">{entry.gridSize}×{entry.gridSize}</span>
                          <Badge variant="default" size="sm">{entry.mode}</Badge>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                size={10}
                                className={
                                  s <= entry.stars
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-white/20"
                                }
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="font-bold text-violet-300">
                        {formatScore(entry.score)}
                      </div>

                      <div className="flex items-center gap-1.5 text-sm text-white/60">
                        <Clock size={12} className="text-white/30" />
                        {formatTime(entry.time)}
                      </div>

                      <div className="flex items-center gap-1.5 text-sm text-white/60">
                        <Move size={12} className="text-white/30" />
                        {entry.moves}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </GlassCard>
          </motion.div>
        </div>
      </main>
    </>
  );
}
