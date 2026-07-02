"use client";

import { motion } from "framer-motion";
import {
  Timer, Move, Layers, Zap, Hand, Pause, RotateCcw, X, Camera, Wifi, WifiOff
} from "lucide-react";
import { formatTime, formatScore } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface GameHUDProps {
  elapsedTime: number;
  moves: number;
  progress: number;
  fps: number;
  handDetected: boolean;
  gridSize: number;
  score: number;
  isPaused: boolean;
  showFPS: boolean;
  onPause: () => void;
  onRestart: () => void;
  onExit: () => void;
  onUpload: () => void;
  className?: string;
}

export function GameHUD({
  elapsedTime,
  moves,
  progress,
  fps,
  handDetected,
  gridSize,
  score,
  isPaused,
  showFPS,
  onPause,
  onRestart,
  onExit,
  onUpload,
  className,
}: GameHUDProps) {
  const progressPct = Math.round(progress * 100);
  const total = gridSize * gridSize;
  const placed = Math.round(progress * total);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Top bar */}
      <div className="flex items-center gap-2">
        {/* Stats row */}
        <div className="flex flex-1 items-center gap-2 flex-wrap">
          <StatPill icon={<Timer size={14} />} label={formatTime(elapsedTime)} />
          <StatPill icon={<Move size={14} />} label={String(moves)} />
          <StatPill
            icon={<Layers size={14} />}
            label={`${placed}/${total}`}
          />
          {showFPS && (
            <StatPill
              icon={<Zap size={14} />}
              label={`${fps} FPS`}
              className={fps < 30 ? "text-amber-400" : ""}
            />
          )}
        </div>

        {/* Hand status */}
        <Badge
          variant={handDetected ? "success" : "warning"}
          pulse={handDetected}
        >
          {handDetected ? (
            <><Hand size={11} /> Detected</>
          ) : (
            <><WifiOff size={11} /> Searching</>
          )}
        </Badge>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <Button variant="glass" size="xs" onClick={onUpload} icon={<Camera size={14} />}>
            New
          </Button>
          <Button
            variant="glass"
            size="xs"
            onClick={onPause}
            icon={<Pause size={14} />}
          >
            {isPaused ? "Resume" : "Pause"}
          </Button>
          <Button variant="glass" size="xs" onClick={onRestart} icon={<RotateCcw size={14} />} />
          <Button variant="danger" size="xs" onClick={onExit} icon={<X size={14} />} />
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
        />
      </div>
    </div>
  );
}

function StatPill({
  icon,
  label,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10 px-3 py-1.5",
        className
      )}
    >
      <span className="text-white/50">{icon}</span>
      <span className="text-sm font-semibold text-white">{label}</span>
    </div>
  );
}
