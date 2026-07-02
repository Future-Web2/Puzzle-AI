import { create } from "zustand";

export type GestureType = "idle" | "point" | "pinch" | "fist" | "open" | "swipe";

export interface GlobalGestureState {
  // Cursor
  cursorX: number;
  cursorY: number;
  isVisible: boolean;
  isPinching: boolean;
  pinchStrength: number;
  gestureType: GestureType;
  confidence: number;

  // Feature flags
  isActive: boolean;
  isGamePage: boolean;
  cameraReady: boolean;
  hasPermission: boolean | null;

  // Hover target
  hoveredElement: Element | null;
  isHoveringClickable: boolean;

  // Trail
  trail: Array<{ x: number; y: number; alpha: number }>;

  // FPS
  fps: number;
}

interface GlobalGestureStore extends GlobalGestureState {
  setCursor: (x: number, y: number) => void;
  setPinching: (v: boolean, strength?: number) => void;
  setGestureType: (t: GestureType) => void;
  setVisible: (v: boolean) => void;
  setActive: (v: boolean) => void;
  setGamePage: (v: boolean) => void;
  setCameraReady: (v: boolean) => void;
  setPermission: (v: boolean | null) => void;
  setHovered: (el: Element | null, clickable: boolean) => void;
  setFps: (fps: number) => void;
  addTrailPoint: (x: number, y: number) => void;
  setConfidence: (v: number) => void;
}

export const useGestureStore = create<GlobalGestureStore>()((set) => ({
  cursorX: 0,
  cursorY: 0,
  isVisible: false,
  isPinching: false,
  pinchStrength: 0,
  gestureType: "idle",
  confidence: 0,
  isActive: false,
  isGamePage: false,
  cameraReady: false,
  hasPermission: null,
  hoveredElement: null,
  isHoveringClickable: false,
  trail: [],
  fps: 0,

  setCursor: (cursorX, cursorY) => set({ cursorX, cursorY }),
  setPinching: (isPinching, pinchStrength = 0) => set({ isPinching, pinchStrength }),
  setGestureType: (gestureType) => set({ gestureType }),
  setVisible: (isVisible) => set({ isVisible }),
  setActive: (isActive) => set({ isActive }),
  setGamePage: (isGamePage) => set({ isGamePage }),
  setCameraReady: (cameraReady) => set({ cameraReady }),
  setPermission: (hasPermission) => set({ hasPermission }),
  setHovered: (hoveredElement, isHoveringClickable) =>
    set({ hoveredElement, isHoveringClickable }),
  setFps: (fps) => set({ fps }),
  setConfidence: (confidence) => set({ confidence }),

  addTrailPoint: (x, y) =>
    set((s) => {
      const trail = [
        { x, y, alpha: 1 },
        ...s.trail.map((p, i) => ({ ...p, alpha: 1 - (i + 1) / 10 })),
      ].slice(0, 10);
      return { trail };
    }),
}));
