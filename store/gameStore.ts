import { create } from "zustand";
import type { GameState, GameMode, GameStatus, GridSize, PuzzlePiece } from "@/types";

const initialState: GameState = {
  status: "idle",
  mode: "classic",
  gridSize: 3,
  pieces: [],
  selectedPieceId: null,
  moves: 0,
  startTime: null,
  elapsedTime: 0,
  imageUrl: null,
  imageBlob: null,
  progress: 0,
  score: 0,
  isPaused: false,
};

interface GameStore extends GameState {
  setStatus: (status: GameStatus) => void;
  setMode: (mode: GameMode) => void;
  setGridSize: (size: GridSize) => void;
  setPieces: (pieces: PuzzlePiece[]) => void;
  updatePiece: (id: number, update: Partial<PuzzlePiece>) => void;
  swapPieces: (id1: number, id2: number) => void;
  selectPiece: (id: number | null) => void;
  incrementMoves: () => void;
  setImageUrl: (url: string | null) => void;
  setImageBlob: (blob: string | null) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  tick: () => void;
  complete: () => void;
  reset: () => void;
  updateProgress: () => void;
  calculateScore: () => number;
}

export const useGameStore = create<GameStore>()((set, get) => ({
  ...initialState,

  setStatus: (status) => set({ status }),
  setMode: (mode) => set({ mode }),
  setGridSize: (gridSize) => set({ gridSize }),
  setPieces: (pieces) => set({ pieces }),

  updatePiece: (id, update) =>
    set((s) => ({
      pieces: s.pieces.map((p) => (p.id === id ? { ...p, ...update } : p)),
    })),

  swapPieces: (id1, id2) =>
    set((s) => {
      const p1 = s.pieces.find((p) => p.id === id1);
      const p2 = s.pieces.find((p) => p.id === id2);
      if (!p1 || !p2) return s;
      const newPieces = s.pieces.map((p) => {
        if (p.id === id1) {
          return {
            ...p,
            currentIndex: p2.currentIndex,
            x: p2.x,
            y: p2.y,
            targetX: p2.targetX,
            targetY: p2.targetY,
            animating: true,
          };
        }
        if (p.id === id2) {
          return {
            ...p,
            currentIndex: p1.currentIndex,
            x: p1.x,
            y: p1.y,
            targetX: p1.targetX,
            targetY: p1.targetY,
            animating: true,
          };
        }
        return p;
      });
      return { pieces: newPieces };
    }),

  selectPiece: (selectedPieceId) => set({ selectedPieceId }),
  incrementMoves: () =>
    set((s) => ({ moves: s.moves + 1 })),

  setImageUrl: (imageUrl) => set({ imageUrl }),
  setImageBlob: (imageBlob) => set({ imageBlob }),

  start: () =>
    set({
      status: "playing",
      startTime: Date.now(),
      elapsedTime: 0,
      moves: 0,
      score: 0,
      progress: 0,
      isPaused: false,
    }),

  pause: () =>
    set((s) => ({
      isPaused: true,
      status: "paused",
      elapsedTime: s.startTime ? s.elapsedTime + (Date.now() - s.startTime) : s.elapsedTime,
      startTime: null,
    })),

  resume: () =>
    set({
      isPaused: false,
      status: "playing",
      startTime: Date.now(),
    }),

  tick: () =>
    set((s) => {
      if (!s.startTime || s.isPaused) return s;
      return { elapsedTime: s.elapsedTime + (Date.now() - s.startTime), startTime: Date.now() };
    }),

  complete: () => {
    const score = get().calculateScore();
    set({ status: "complete", score });
  },

  reset: () => set({ ...initialState }),

  updateProgress: () =>
    set((s) => {
      const total = s.pieces.length;
      if (total === 0) return s;
      const placed = s.pieces.filter((p) => p.isPlaced).length;
      return { progress: placed / total };
    }),

  calculateScore: () => {
    const { moves, elapsedTime, gridSize } = get();
    const total = gridSize * gridSize;
    const timeBonus = Math.max(0, 300000 - elapsedTime) / 1000;
    const movePenalty = Math.max(0, moves - total);
    const base = total * 1000;
    return Math.round(base + timeBonus * 10 - movePenalty * 50);
  },
}));
