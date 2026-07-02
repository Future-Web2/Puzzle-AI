"use client";

import { useEffect, useRef } from "react";
import { motion, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { useGestureStore } from "@/store/gestureStore";

export function VirtualCursor() {
  const {
    cursorX,
    cursorY,
    isVisible,
    isPinching,
    pinchStrength,
    gestureType,
    isHoveringClickable,
    trail,
    isGamePage,
    isActive,
    confidence,
  } = useGestureStore();

  const springX = useSpring(cursorX, { stiffness: 500, damping: 35 });
  const springY = useSpring(cursorY, { stiffness: 500, damping: 35 });

  const outerSize = isPinching
    ? 28 - pinchStrength * 12
    : isHoveringClickable
    ? 44
    : 32;

  if (!isActive || isGamePage) return null;

  return (
    <>
      {/* Trail dots */}
      {isVisible &&
        trail.map((pt, i) => (
          <div
            key={i}
            className="pointer-events-none fixed z-[9998]"
            style={{
              left: pt.x,
              top: pt.y,
              transform: "translate(-50%, -50%)",
              opacity: pt.alpha * 0.35,
              width: 8 - i * 0.6,
              height: 8 - i * 0.6,
              borderRadius: "50%",
              background: isPinching ? "#7c3aed" : "#3b82f6",
            }}
          />
        ))}

      {/* Main cursor */}
      <motion.div
        className="pointer-events-none fixed z-[9999]"
        style={{ left: springX, top: springY, x: "-50%", y: "-50%" }}
      >
        <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="relative flex items-center justify-center"
            >
              {/* Outer ring */}
              <motion.div
                className="rounded-full border-2 absolute"
                animate={{
                  width: outerSize,
                  height: outerSize,
                  borderColor: isPinching
                    ? "rgba(124,58,237,0.9)"
                    : isHoveringClickable
                    ? "rgba(59,130,246,0.9)"
                    : "rgba(255,255,255,0.8)",
                  boxShadow: isPinching
                    ? "0 0 20px rgba(124,58,237,0.7), 0 0 40px rgba(124,58,237,0.4)"
                    : isHoveringClickable
                    ? "0 0 20px rgba(59,130,246,0.6)"
                    : "0 0 12px rgba(255,255,255,0.2)",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
              />

              {/* Inner dot */}
              <motion.div
                className="rounded-full"
                animate={{
                  width: isPinching ? 10 : 6,
                  height: isPinching ? 10 : 6,
                  backgroundColor: isPinching
                    ? "#a78bfa"
                    : isHoveringClickable
                    ? "#60a5fa"
                    : "rgba(255,255,255,0.9)",
                  boxShadow: isPinching
                    ? "0 0 12px rgba(167,139,250,0.9)"
                    : "",
                }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              />

              {/* Pinch burst rings */}
              {isPinching && (
                <motion.div
                  className="absolute rounded-full border border-violet-400/50"
                  animate={{
                    width: [outerSize, outerSize + 24],
                    height: [outerSize, outerSize + 24],
                    opacity: [0.6, 0],
                  }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: "easeOut" }}
                />
              )}

              {/* Hover "click" indicator */}
              {isHoveringClickable && !isPinching && (
                <motion.div
                  className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  <span className="rounded-full bg-black/60 backdrop-blur-sm border border-white/20 px-2 py-0.5 text-[10px] text-white/70">
                    pinch to click
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Confidence bar (bottom left) */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            className="pointer-events-none fixed bottom-4 left-4 z-[9997] flex items-center gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="h-1 w-16 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-violet-500"
                animate={{ width: `${confidence * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
              />
            </div>
            <span className="text-[10px] text-white/30">
              {gestureType !== "idle" ? gestureType : "✋"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
