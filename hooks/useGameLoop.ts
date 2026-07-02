"use client";

import { useEffect, useRef, useCallback } from "react";

export function useGameLoop(
  callback: (deltaTime: number) => void,
  active: boolean
): void {
  const callbackRef = useRef(callback);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  callbackRef.current = callback;

  const loop = useCallback((timestamp: number) => {
    const delta = lastTimeRef.current ? timestamp - lastTimeRef.current : 16;
    lastTimeRef.current = timestamp;
    callbackRef.current(Math.min(delta, 100));
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (!active) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        lastTimeRef.current = null;
      }
      return;
    }

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        lastTimeRef.current = null;
      }
    };
  }, [active, loop]);
}
