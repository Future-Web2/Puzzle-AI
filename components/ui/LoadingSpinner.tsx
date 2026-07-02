"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  message?: string;
  className?: string;
  fullScreen?: boolean;
}

const sizes = {
  sm: "h-6 w-6 border-2",
  md: "h-12 w-12 border-3",
  lg: "h-16 w-16 border-4",
};

export function LoadingSpinner({
  size = "md",
  message,
  className,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const spinner = (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div
        className={cn(
          "rounded-full border-violet-500 border-t-transparent animate-spin",
          sizes[size]
        )}
        style={{ borderStyle: "solid" }}
      />
      {message && (
        <motion.p
          className="text-sm text-white/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/80 backdrop-blur-md">
        {spinner}
      </div>
    );
  }

  return spinner;
}

export function PuzzleLoader({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative h-16 w-16">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="absolute h-6 w-6 rounded-md bg-gradient-to-br from-violet-600 to-blue-600"
            style={{
              top: i < 2 ? 0 : "calc(50% + 2px)",
              left: i % 2 === 0 ? 0 : "calc(50% + 2px)",
            }}
            animate={{
              opacity: [0.4, 1, 0.4],
              scale: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
      {message && <p className="text-sm text-white/60">{message}</p>}
    </div>
  );
}
