"use client";

import { motion } from "framer-motion";

interface PuzzlePieceProps {
  size?: number;
  color?: string;
  glowColor?: string;
  rotate?: number;
  className?: string;
  animated?: boolean;
  delay?: number;
  /** tab config: T=top, R=right, B=bottom, L=left; positive = outward, negative = inward */
  tabs?: { top: 1 | -1 | 0; right: 1 | -1 | 0; bottom: 1 | -1 | 0; left: 1 | -1 | 0 };
}

function buildPiecePath(
  w: number,
  h: number,
  tabs: { top: number; right: number; bottom: number; left: number }
): string {
  const t = Math.min(w, h) * 0.18; // tab depth
  const ti = Math.min(w, h) * 0.22; // tab indent from corner
  const tw = Math.min(w, h) * 0.26; // tab width half

  const top = tabs.top;
  const right = tabs.right;
  const bottom = tabs.bottom;
  const left = tabs.left;

  return [
    `M 0,0`,
    // Top side
    `L ${w / 2 - tw},0`,
    top !== 0
      ? `C ${w / 2 - tw},${-top * t * 0.3} ${w / 2 - tw * 0.5},${-top * t} ${w / 2},${-top * t}
         C ${w / 2 + tw * 0.5},${-top * t} ${w / 2 + tw},${-top * t * 0.3} ${w / 2 + tw},0`
      : `L ${w / 2 + tw},0`,
    `L ${w},0`,
    // Right side
    `L ${w},${h / 2 - tw}`,
    right !== 0
      ? `C ${w + right * t * 0.3},${h / 2 - tw} ${w + right * t},${h / 2 - tw * 0.5} ${w + right * t},${h / 2}
         C ${w + right * t},${h / 2 + tw * 0.5} ${w + right * t * 0.3},${h / 2 + tw} ${w},${h / 2 + tw}`
      : `L ${w},${h / 2 + tw}`,
    `L ${w},${h}`,
    // Bottom side (reversed)
    `L ${w / 2 + tw},${h}`,
    bottom !== 0
      ? `C ${w / 2 + tw},${h - bottom * t * 0.3} ${w / 2 + tw * 0.5},${h - bottom * t} ${w / 2},${h - bottom * t}
         C ${w / 2 - tw * 0.5},${h - bottom * t} ${w / 2 - tw},${h - bottom * t * 0.3} ${w / 2 - tw},${h}`
      : `L ${w / 2 - tw},${h}`,
    `L 0,${h}`,
    // Left side (reversed)
    `L 0,${h / 2 + tw}`,
    left !== 0
      ? `C ${-left * t * 0.3},${h / 2 + tw} ${-left * t},${h / 2 + tw * 0.5} ${-left * t},${h / 2}
         C ${-left * t},${h / 2 - tw * 0.5} ${-left * t * 0.3},${h / 2 - tw} 0,${h / 2 - tw}`
      : `L 0,${h / 2 - tw}`,
    `Z`,
  ].join(" ");
}

const PIECE_CONFIGS = [
  { top: 1, right: -1, bottom: -1, left: 1 },
  { top: -1, right: 1, bottom: 1, left: -1 },
  { top: 1, right: 1, bottom: -1, left: -1 },
  { top: -1, right: -1, bottom: 1, left: 1 },
  { top: 1, right: -1, bottom: 1, left: -1 },
  { top: -1, right: 1, bottom: -1, left: 1 },
] as const;

export function PuzzlePieceSVG({
  size = 80,
  color = "url(#puzzleGrad0)",
  glowColor = "rgba(124,58,237,0.4)",
  rotate = 0,
  className,
  animated = true,
  delay = 0,
  tabs = { top: 1, right: -1, bottom: -1, left: 1 },
}: PuzzlePieceProps) {
  const pad = size * 0.25;
  const vw = size + pad * 2;
  const vh = size + pad * 2;
  const path = buildPiecePath(size, size, tabs);

  const Wrapper = animated ? motion.div : "div";
  const animProps = animated
    ? {
        animate: { y: [0, -8, 0], rotate: [rotate - 2, rotate + 2, rotate - 2] },
        transition: { duration: 5 + delay * 0.5, repeat: Infinity, ease: "easeInOut", delay },
      }
    : {};

  return (
    <Wrapper className={className} {...animProps}>
      <svg
        width={vw}
        height={vh}
        viewBox={`${-pad} ${-pad} ${vw} ${vh}`}
        overflow="visible"
        style={{ filter: `drop-shadow(0 8px 20px ${glowColor})` }}
      >
        <defs>
          <radialGradient id="puzzleGrad0" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </radialGradient>
          <radialGradient id="puzzleGrad1" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </radialGradient>
          <radialGradient id="puzzleGrad2" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </radialGradient>
          <radialGradient id="puzzleGrad3" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          <radialGradient id="puzzleGrad4" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#db2777" />
          </radialGradient>
          <radialGradient id="puzzleGrad5" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>

        <path
          d={path}
          fill={color}
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={1.5}
        />

        {/* Shine overlay */}
        <path
          d={path}
          fill="url(#shine)"
          opacity={0.4}
        />
        <defs>
          <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.35" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>
    </Wrapper>
  );
}

// Pre-built set of 6 floating pieces
export function FloatingPuzzlePieces() {
  const pieces = [
    { size: 72,  color: "url(#puzzleGrad0)", glow: "rgba(124,58,237,0.5)", x: "8%",  y: "15%", rotate: -15, delay: 0,   tabs: PIECE_CONFIGS[0] },
    { size: 56,  color: "url(#puzzleGrad1)", glow: "rgba(59,130,246,0.5)",  x: "88%", y: "20%", rotate: 20,  delay: 0.8, tabs: PIECE_CONFIGS[1] },
    { size: 88,  color: "url(#puzzleGrad2)", glow: "rgba(16,185,129,0.5)",  x: "5%",  y: "65%", rotate: 8,   delay: 1.6, tabs: PIECE_CONFIGS[2] },
    { size: 64,  color: "url(#puzzleGrad3)", glow: "rgba(249,115,22,0.5)",  x: "90%", y: "60%", rotate: -25, delay: 0.4, tabs: PIECE_CONFIGS[3] },
    { size: 48,  color: "url(#puzzleGrad4)", glow: "rgba(236,72,153,0.5)",  x: "15%", y: "82%", rotate: 12,  delay: 1.2, tabs: PIECE_CONFIGS[4] },
    { size: 60,  color: "url(#puzzleGrad5)", glow: "rgba(245,158,11,0.5)",  x: "80%", y: "78%", rotate: -8,  delay: 2.0, tabs: PIECE_CONFIGS[5] },
  ];

  return (
    <>
      {pieces.map((p, i) => (
        <div
          key={i}
          className="pointer-events-none absolute"
          style={{ left: p.x, top: p.y, transform: `rotate(${p.rotate}deg)` }}
        >
          <PuzzlePieceSVG
            size={p.size}
            color={p.color}
            glowColor={p.glow}
            rotate={p.rotate}
            animated
            delay={p.delay}
            tabs={p.tabs}
          />
        </div>
      ))}
    </>
  );
}
