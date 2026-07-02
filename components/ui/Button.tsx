"use client";

import { motion } from "framer-motion";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { SoundEngine } from "@/lib/audio/soundEngine";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "glass";
type Size = "xs" | "sm" | "md" | "lg" | "xl";

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-glow " +
    "hover:from-violet-500 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] active:scale-[0.97]",
  secondary:
    "bg-white/10 text-white border border-white/20 hover:bg-white/15 hover:border-white/30 active:scale-[0.97]",
  ghost:
    "text-white/80 hover:text-white hover:bg-white/8 active:scale-[0.97]",
  danger:
    "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 hover:text-red-300 active:scale-[0.97]",
  glass:
    "bg-white/[0.06] text-white border border-white/10 backdrop-blur-xl " +
    "hover:bg-white/[0.10] hover:border-white/20 active:scale-[0.97]",
};

const sizes: Record<Size, string> = {
  xs: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  sm: "px-4 py-2 text-sm rounded-xl gap-2",
  md: "px-6 py-3 text-sm rounded-xl gap-2",
  lg: "px-8 py-4 text-base rounded-2xl gap-2.5",
  xl: "px-10 py-5 text-lg rounded-2xl gap-3",
};

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  disabled,
  onClick,
  ...props
}: ButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading) {
      try { SoundEngine.click(); } catch { /* silent */ }
      onClick?.(e as Parameters<typeof onClick>[0]);
    }
  };

  return (
    <motion.button
      className={cn(
        "inline-flex items-center justify-center font-semibold",
        "transition-all duration-200 select-none",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        "disabled:opacity-40 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.02 }}
      onClick={handleClick as React.MouseEventHandler<HTMLButtonElement>}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children}
      {!loading && iconRight && (
        <span className="flex-shrink-0">{iconRight}</span>
      )}
    </motion.button>
  );
}
