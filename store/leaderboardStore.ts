import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  LeaderboardEntry,
  Achievement,
  PlayerProfile,
  PlayerStats,
  GameResult,
  GridSize,
  GameMode,
} from "@/types";

const ACHIEVEMENT_DEFS: Omit<Achievement, "unlockedAt" | "progress">[] = [
  { id: "first_win", title: "First Victory", description: "Complete your first puzzle", icon: "🏆" },
  { id: "ten_wins", title: "Puzzle Enthusiast", description: "Complete 10 puzzles", icon: "⭐", maxProgress: 10 },
  { id: "hundred_wins", title: "Puzzle Master", description: "Complete 100 puzzles", icon: "👑", maxProgress: 100 },
  { id: "perfect_game", title: "Perfect Game", description: "Complete a puzzle with minimum moves", icon: "💎" },
  { id: "speed_demon", title: "Speed Demon", description: "Complete a 3x3 puzzle in under 60 seconds", icon: "⚡" },
  { id: "no_hints", title: "Pure Skill", description: "Complete a 4x4 without any help", icon: "🎯" },
  { id: "daily_player", title: "Daily Player", description: "Play 7 days in a row", icon: "📅", maxProgress: 7 },
  { id: "hand_master", title: "Hand Master", description: "Play 50 games with hand tracking", icon: "✋", maxProgress: 50 },
];

const defaultStats: PlayerStats = {
  totalMoves: 0,
  totalTime: 0,
  averageTime: 0,
  averageMoves: 0,
  winRate: 0,
  bestStreak: 0,
  currentStreak: 0,
  byGridSize: {
    2: { games: 0, wins: 0, bestTime: Infinity },
    3: { games: 0, wins: 0, bestTime: Infinity },
    4: { games: 0, wins: 0, bestTime: Infinity },
    5: { games: 0, wins: 0, bestTime: Infinity },
    6: { games: 0, wins: 0, bestTime: Infinity },
  },
  byMode: {
    classic: { games: 0, wins: 0, bestScore: 0 },
    timeAttack: { games: 0, wins: 0, bestScore: 0 },
    zen: { games: 0, wins: 0, bestScore: 0 },
    challenge: { games: 0, wins: 0, bestScore: 0 },
    daily: { games: 0, wins: 0, bestScore: 0 },
    random: { games: 0, wins: 0, bestScore: 0 },
  },
};

const createDefaultProfile = (): PlayerProfile => ({
  id: crypto.randomUUID(),
  username: "Player",
  totalGames: 0,
  totalWins: 0,
  bestTime: Infinity,
  bestScore: 0,
  achievements: ACHIEVEMENT_DEFS.map((a) => ({ ...a })),
  stats: defaultStats,
  joinedAt: Date.now(),
});

interface LeaderboardStore {
  entries: LeaderboardEntry[];
  profile: PlayerProfile;
  setUsername: (name: string) => void;
  setAvatar: (url: string) => void;
  setTelegramId: (id: number) => void;
  addResult: (result: GameResult) => Achievement[];
  getTopEntries: (limit?: number) => LeaderboardEntry[];
  getPersonalBest: (gridSize: GridSize, mode: GameMode) => LeaderboardEntry | null;
  clearLeaderboard: () => void;
}

export const useLeaderboardStore = create<LeaderboardStore>()(
  persist(
    (set, get) => ({
      entries: [],
      profile: createDefaultProfile(),

      setUsername: (username) =>
        set((s) => ({ profile: { ...s.profile, username } })),

      setAvatar: (avatar) =>
        set((s) => ({ profile: { ...s.profile, avatar } })),

      setTelegramId: (telegramId) =>
        set((s) => ({ profile: { ...s.profile, telegramId } })),

      addResult: (result) => {
        const { profile } = get();
        const newlyUnlocked: Achievement[] = [];

        const updatedStats = { ...profile.stats };
        updatedStats.totalMoves += result.moves;
        updatedStats.totalTime += result.time;
        updatedStats.totalMoves = updatedStats.totalMoves;

        const gridEntry = updatedStats.byGridSize[result.gridSize];
        gridEntry.games += 1;
        gridEntry.wins += 1;
        gridEntry.bestTime = Math.min(gridEntry.bestTime, result.time);

        const modeEntry = updatedStats.byMode[result.mode];
        modeEntry.games += 1;
        modeEntry.wins += 1;
        modeEntry.bestScore = Math.max(modeEntry.bestScore, result.score);

        const totalGames = profile.totalGames + 1;
        const totalWins = profile.totalWins + 1;
        updatedStats.averageTime = updatedStats.totalTime / totalWins;
        updatedStats.winRate = totalWins / totalGames;

        const updatedAchievements = profile.achievements.map((ach) => {
          if (ach.unlockedAt) return ach;
          let unlock = false;
          if (ach.id === "first_win" && totalWins >= 1) unlock = true;
          if (ach.id === "ten_wins" && totalWins >= 10) unlock = true;
          if (ach.id === "hundred_wins" && totalWins >= 100) unlock = true;
          if (ach.id === "speed_demon" && result.gridSize === 3 && result.time < 60000) unlock = true;
          if (unlock) {
            newlyUnlocked.push({ ...ach, unlockedAt: Date.now() });
            return { ...ach, unlockedAt: Date.now() };
          }
          const progress = ach.id === "ten_wins"
            ? Math.min(totalWins, 10)
            : ach.id === "hundred_wins"
            ? Math.min(totalWins, 100)
            : ach.progress;
          return { ...ach, progress };
        });

        const newEntry: LeaderboardEntry = {
          id: result.id,
          username: profile.username,
          avatar: profile.avatar,
          score: result.score,
          moves: result.moves,
          time: result.time,
          accuracy: result.accuracy,
          stars: result.stars,
          gridSize: result.gridSize,
          mode: result.mode,
          completedAt: result.completedAt,
        };

        set((s) => ({
          entries: [...s.entries, newEntry]
            .sort((a, b) => b.score - a.score)
            .slice(0, 1000),
          profile: {
            ...profile,
            totalGames,
            totalWins,
            bestTime: Math.min(profile.bestTime, result.time),
            bestScore: Math.max(profile.bestScore, result.score),
            stats: updatedStats,
            achievements: updatedAchievements,
          },
        }));

        return newlyUnlocked;
      },

      getTopEntries: (limit = 10) =>
        get().entries.slice(0, limit).map((e, i) => ({ ...e, rank: i + 1 })),

      getPersonalBest: (gridSize, mode) => {
        const matches = get().entries.filter(
          (e) => e.gridSize === gridSize && e.mode === mode
        );
        return matches.sort((a, b) => b.score - a.score)[0] ?? null;
      },

      clearLeaderboard: () => set({ entries: [] }),
    }),
    {
      name: "hand-puzzle-leaderboard",
      version: 1,
    }
  )
);
