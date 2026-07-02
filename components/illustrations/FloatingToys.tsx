"use client";

import { motion } from "framer-motion";
import { FloatingPuzzlePieces } from "./PuzzlePieceSVG";

/** Star / sparkle SVG */
function Sparkle({ size = 20, color = "#a78bfa", className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8], rotate: [0, 45, 0] }}
      transition={{ duration: 2.5 + delay * 0.3, repeat: Infinity, delay }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2 L13.5 9 L20 12 L13.5 15 L12 22 L10.5 15 L4 12 L10.5 9 Z"
          fill={color}
          opacity={0.9}
        />
      </svg>
    </motion.div>
  );
}

/** Small hexagon shape */
function Hexagon({ size = 30, color = "rgba(59,130,246,0.3)", className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      animate={{ rotate: [0, 60, 0], opacity: [0.4, 0.8, 0.4] }}
      transition={{ duration: 8 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100">
        <polygon
          points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
          fill={color}
          stroke={color.replace("0.3", "0.6")}
          strokeWidth={3}
        />
      </svg>
    </motion.div>
  );
}

/** Isometric 3D cube */
function IsoCube({ size = 50, color = "#7c3aed", className = "", delay = 0 }) {
  const s = size;
  const h = s * 0.5;
  const q = s * 0.25;

  const top = `${s / 2},${q} ${s},${h} ${s / 2},${h + q} 0,${h}`;
  const left = `0,${h} ${s / 2},${h + q} ${s / 2},${s} 0,${h + q}`;
  const right = `${s / 2},${h + q} ${s},${h} ${s},${h + q} ${s / 2},${s}`;

  const lighten = (hex: string, amt: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, (num >> 16) + amt);
    const g = Math.min(255, ((num >> 8) & 0xff) + amt);
    const b = Math.min(255, (num & 0xff) + amt);
    return `rgb(${r},${g},${b})`;
  };

  return (
    <motion.div
      className={className}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4 + delay * 0.4, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <polygon points={top} fill={lighten(color, 40)} opacity={0.9} />
        <polygon points={left} fill={color} opacity={0.85} />
        <polygon points={right} fill={lighten(color, -30)} opacity={0.85} />
      </svg>
    </motion.div>
  );
}

/** Ring / donut shape */
function Ring({ size = 60, color = "rgba(124,58,237,0.25)", className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 20 + delay * 3, repeat: Infinity, ease: "linear", delay }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth={8} />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke={color.replace("0.25", "0.5")}
          strokeWidth={2}
          strokeDasharray="20 10"
        />
      </svg>
    </motion.div>
  );
}

/** Full decorative toy layer for home page */
export function FloatingToys() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Puzzle pieces */}
      <FloatingPuzzlePieces />

      {/* Sparkles */}
      <Sparkle size={18} color="#a78bfa" className="absolute top-[12%] left-[30%]" delay={0} />
      <Sparkle size={12} color="#60a5fa" className="absolute top-[25%] right-[25%]" delay={0.8} />
      <Sparkle size={22} color="#34d399" className="absolute bottom-[20%] left-[45%]" delay={1.5} />
      <Sparkle size={14} color="#fbbf24" className="absolute top-[45%] left-[20%]" delay={2.2} />
      <Sparkle size={16} color="#f472b6" className="absolute bottom-[35%] right-[18%]" delay={0.5} />
      <Sparkle size={10} color="#a78bfa" className="absolute top-[70%] right-[35%]" delay={3.0} />

      {/* Hexagons */}
      <Hexagon size={36} color="rgba(124,58,237,0.2)" className="absolute top-[8%] left-[55%]" delay={1} />
      <Hexagon size={24} color="rgba(59,130,246,0.25)" className="absolute bottom-[15%] left-[22%]" delay={2} />
      <Hexagon size={44} color="rgba(16,185,129,0.15)" className="absolute top-[55%] right-[8%]" delay={0.5} />

      {/* Isometric cubes */}
      <IsoCube size={44} color="#7c3aed" className="absolute top-[30%] left-[5%] opacity-60" delay={0} />
      <IsoCube size={34} color="#2563eb" className="absolute top-[18%] right-[12%] opacity-50" delay={1.5} />
      <IsoCube size={28} color="#059669" className="absolute bottom-[28%] right-[25%] opacity-50" delay={0.7} />
      <IsoCube size={38} color="#d97706" className="absolute bottom-[10%] right-[50%] opacity-40" delay={2.5} />

      {/* Rings */}
      <Ring size={70} color="rgba(124,58,237,0.15)" className="absolute top-[5%] right-[40%]" delay={0} />
      <Ring size={50} color="rgba(59,130,246,0.2)" className="absolute bottom-[5%] left-[60%]" delay={3} />
      <Ring size={90} color="rgba(16,185,129,0.1)" className="absolute top-[40%] left-[40%]" delay={6} />

      {/* Gradient dots grid (subtle) */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(167,139,250,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
    </div>
  );
}

/** Hero game preview with animated assembled puzzle */
export function PuzzlePreview({ gridSize = 3 }: { gridSize?: number }) {
  const cells = Array.from({ length: gridSize * gridSize }, (_, i) => i);
  const colors = [
    "#7c3aed", "#6d28d9", "#5b21b6",
    "#2563eb", "#1d4ed8", "#1e40af",
    "#0891b2", "#0e7490", "#0c4a6e",
  ];

  return (
    <div
      className="relative"
      style={{ width: gridSize * 64 + 8, height: gridSize * 64 + 8 }}
    >
      {cells.map((i) => {
        const col = i % gridSize;
        const row = Math.floor(i / gridSize);
        return (
          <motion.div
            key={i}
            className="absolute rounded-lg border border-white/10"
            style={{
              left: col * 64 + col * 4,
              top: row * 64 + row * 4,
              width: 64,
              height: 64,
              background: `linear-gradient(135deg, ${colors[i % colors.length]}, ${colors[(i + 3) % colors.length]})`,
            }}
            initial={{ opacity: 0, scale: 0.5, rotate: Math.random() * 40 - 20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{
              delay: 1 + i * 0.08,
              type: "spring",
              damping: 14,
              stiffness: 120,
            }}
          >
            {/* Shine */}
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/25 to-transparent" />
          </motion.div>
        );
      })}

      {/* Completion glow */}
      <motion.div
        className="absolute inset-0 rounded-xl"
        animate={{
          boxShadow: [
            "0 0 0px rgba(124,58,237,0)",
            "0 0 40px rgba(124,58,237,0.5)",
            "0 0 0px rgba(124,58,237,0)",
          ],
        }}
        transition={{ delay: gridSize * gridSize * 0.08 + 1.5, duration: 1.5 }}
      />
    </div>
  );
}
