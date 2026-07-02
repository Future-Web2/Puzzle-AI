"use client";

import { useEffect, forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isReady: boolean;
  mirrored?: boolean;
  className?: string;
  blur?: boolean;
  opacity?: number;
}

export const CameraView = forwardRef<HTMLDivElement, CameraViewProps>(
  ({ videoRef, isReady, mirrored = true, className, blur = false, opacity = 1 }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden bg-black",
          className
        )}
        style={{ opacity }}
      >
        {/* Camera video */}
        <video
          ref={videoRef}
          className={cn(
            "absolute inset-0 h-full w-full object-cover",
            mirrored && "scale-x-[-1]",
            blur && "scale-105 blur-sm",
            !isReady && "opacity-0"
          )}
          playsInline
          muted
          autoPlay
          aria-label="Camera feed"
        />

        {/* Loading state */}
        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-white/60">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
              <span className="text-sm">Starting camera...</span>
            </div>
          </div>
        )}

        {/* Gradient vignette */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
        </div>

        {/* Corner markers */}
        {isReady && (
          <>
            {[
              "top-3 left-3 border-t-2 border-l-2",
              "top-3 right-3 border-t-2 border-r-2",
              "bottom-3 left-3 border-b-2 border-l-2",
              "bottom-3 right-3 border-b-2 border-r-2",
            ].map((classes, i) => (
              <motion.div
                key={i}
                className={cn(
                  "absolute h-6 w-6 rounded-sm border-violet-400/60",
                  classes
                )}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
              />
            ))}
          </>
        )}
      </div>
    );
  }
);

CameraView.displayName = "CameraView";
