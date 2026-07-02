"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { HandTrackingState, HandResult, GestureState } from "@/types";
import { getHandLandmarker, parseHandResults, destroyHandLandmarker } from "@/lib/ai/handLandmarker";
import { detectGesture, getPrimaryHand, resetSmoothingState } from "@/lib/ai/gestureRecognizer";

interface UseHandTrackingOptions {
  numHands?: 1 | 2;
  pinchThreshold?: number;
  smoothing?: number;
  canvasWidth?: number;
  canvasHeight?: number;
  mirrored?: boolean;
  enabled?: boolean;
}

interface UseHandTrackingReturn {
  state: HandTrackingState;
  gesture: GestureState | null;
  initTracking: () => Promise<void>;
  detectFrame: (videoEl: HTMLVideoElement) => HandResult[];
  destroy: () => void;
}

const DEFAULT_STATE: HandTrackingState = {
  isInitialized: false,
  isDetecting: false,
  hands: [],
  primaryGesture: null,
  fps: 0,
  error: null,
};

export function useHandTracking(opts: UseHandTrackingOptions = {}): UseHandTrackingReturn {
  const {
    numHands = 1,
    pinchThreshold = 0.06,
    smoothing = 0.5,
    canvasWidth = 1280,
    canvasHeight = 720,
    mirrored = true,
    enabled = true,
  } = opts;

  const [state, setState] = useState<HandTrackingState>(DEFAULT_STATE);
  const fpsCounterRef = useRef({ frames: 0, lastTime: Date.now(), fps: 0 });
  const landmarkerRef = useRef<Awaited<ReturnType<typeof getHandLandmarker>> | null>(null);

  const initTracking = useCallback(async () => {
    if (!enabled) return;
    setState((s) => ({ ...s, error: null }));
    try {
      landmarkerRef.current = await getHandLandmarker(numHands);
      resetSmoothingState();
      setState((s) => ({ ...s, isInitialized: true }));
    } catch {
      setState((s) => ({
        ...s,
        error: "error.mediapipe.load",
        isInitialized: false,
      }));
    }
  }, [enabled, numHands]);

  const detectFrame = useCallback(
    (videoEl: HTMLVideoElement): HandResult[] => {
      if (!landmarkerRef.current || !enabled) return [];

      const now = Date.now();
      let result;
      try {
        result = landmarkerRef.current.detectForVideo(videoEl, now);
      } catch {
        return [];
      }

      const hands = parseHandResults(result);
      const primaryHand = getPrimaryHand(hands);
      const gesture = primaryHand
        ? detectGesture(primaryHand, {
            pinchThreshold,
            smoothing,
            canvasWidth,
            canvasHeight,
            mirrored,
          })
        : null;

      // FPS calculation
      const fc = fpsCounterRef.current;
      fc.frames++;
      if (now - fc.lastTime >= 1000) {
        fc.fps = fc.frames;
        fc.frames = 0;
        fc.lastTime = now;
      }

      setState((s) => ({
        ...s,
        isDetecting: hands.length > 0,
        hands,
        primaryGesture: gesture,
        fps: fc.fps,
      }));

      return hands;
    },
    [enabled, pinchThreshold, smoothing, canvasWidth, canvasHeight, mirrored]
  );

  const destroy = useCallback(() => {
    destroyHandLandmarker();
    landmarkerRef.current = null;
    setState(DEFAULT_STATE);
  }, []);

  useEffect(() => {
    if (enabled) {
      initTracking();
    }
    return () => {
      // Don't destroy on unmount — landmarker is shared singleton
      setState(DEFAULT_STATE);
    };
  }, [enabled, initTracking]);

  return {
    state,
    gesture: state.primaryGesture,
    initTracking,
    detectFrame,
    destroy,
  };
}
