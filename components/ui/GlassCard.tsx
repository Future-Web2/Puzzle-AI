"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  glow?: boolean;
  glowColor?: string;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg" | "xl";
}

const paddings = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-6 sm:p-8",
  xl: "p-8 sm:p-10",
};

export function GlassCard({
  children,
  className,
  glow = false,
  glowColor = "rgba(124, 58, 237, 0.3)",
  hover = false,
  padding = "md",
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "relative rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl",
        "before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-br",
        "before:from-white/[0.08] before:to-transparent before:pointer-events-none",
        paddings[padding],
        hover && "transition-all duration-300 hover:bg-white/[0.09] hover:border-white/20 cursor-pointer",
        className
      )}
      style={{
        boxShadow: glow
          ? `0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1), 0 0 40px ${glowColor}`
          : "0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)",
        ...props.style,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
