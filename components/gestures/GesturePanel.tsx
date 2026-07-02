"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Hand, ChevronUp, ChevronDown, X, Camera, CameraOff } from "lucide-react";
import { useGestureStore } from "@/store/gestureStore";
import { cn } from "@/lib/utils";

const GESTURES = [
  { emoji: "👆", label: "Point", desc: "Move to hover" },
  { emoji: "🤏", label: "Pinch", desc: "Click anything" },
  { emoji: "✋", label: "Open hand", desc: "Scroll page" },
  { emoji: "✊", label: "Fist", desc: "Stop scrolling" },
];

export function GesturePanel() {
  const {
    isActive,
    setActive,
    cameraReady,
    hasPermission,
    isVisible,
    gestureType,
    fps,
    isGamePage,
  } = useGestureStore();

  const [expanded, setExpanded] = useState(false);

  if (isGamePage) return null;

  return (
    <div className="pointer-events-auto fixed bottom-4 right-4 z-[9996] flex flex-col items-end gap-2">
      {/* Gesture hint panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="rounded-2xl border border-white/10 bg-black/70 backdrop-blur-2xl p-4 w-52"
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ type: "spring", damping: 20, stiffness: 280 }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                Hand Gestures
              </span>
              <button
                onClick={() => setExpanded(false)}
                className="text-white/30 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-2">
              {GESTURES.map((g) => (
                <div
                  key={g.label}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 transition-colors",
                    gestureType === g.label.toLowerCase().replace(" ", "")
                      ? "bg-violet-500/20 border border-violet-500/30"
                      : "bg-white/[0.04]"
                  )}
                >
                  <span className="text-xl">{g.emoji}</span>
                  <div>
                    <p className="text-xs font-semibold text-white">{g.label}</p>
                    <p className="text-[10px] text-white/40">{g.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {isActive && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between text-[10px] text-white/40">
                  <span>Status</span>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        cameraReady ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                      )}
                    />
                    <span>{cameraReady ? `Live · ${fps} FPS` : "Starting..."}</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        className={cn(
          "flex items-center gap-2 rounded-2xl border px-4 py-2.5 backdrop-blur-xl",
          "transition-all duration-200 shadow-lg",
          isActive && isVisible
            ? "border-violet-500/50 bg-violet-600/20 text-violet-300 shadow-[0_0_20px_rgba(124,58,237,0.3)]"
            : isActive
            ? "border-white/15 bg-black/50 text-white/70"
            : "border-white/10 bg-black/40 text-white/40 hover:text-white/70 hover:border-white/20"
        )}
        onClick={() => {
          if (isActive) {
            setActive(false);
          } else {
            setActive(true);
          }
        }}
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.03 }}
      >
        {isActive ? (
          <>
            <motion.div
              animate={isVisible ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Hand size={16} />
            </motion.div>
            <span className="text-xs font-semibold">
              {isVisible ? "Hand Active" : "Searching..."}
            </span>
            {isVisible && (
              <div className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
            )}
          </>
        ) : (
          <>
            <CameraOff size={16} />
            <span className="text-xs font-semibold">Enable Gestures</span>
          </>
        )}

        {/* Expand toggle */}
        <button
          className="ml-1 text-white/30 hover:text-white/60 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </motion.button>

      {/* Permission denied notice */}
      <AnimatePresence>
        {hasPermission === false && (
          <motion.div
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400 max-w-[200px] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            Camera blocked. Enable in browser settings.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
