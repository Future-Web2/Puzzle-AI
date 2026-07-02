"use client";

import { motion } from "framer-motion";

interface AIHandSVGProps {
  size?: number;
  className?: string;
}

/** Stylized vector AI hand with landmark dots and connection lines */
export function AIHandSVG({ size = 240, className }: AIHandSVGProps) {
  // Landmark positions (normalized to 100x110 space)
  const landmarks = [
    // Wrist
    { x: 50, y: 98 },
    // Thumb
    { x: 22, y: 82 }, { x: 14, y: 70 }, { x: 10, y: 58 }, { x: 8, y: 46 },
    // Index
    { x: 36, y: 76 }, { x: 32, y: 56 }, { x: 30, y: 40 }, { x: 29, y: 26 },
    // Middle
    { x: 50, y: 74 }, { x: 50, y: 52 }, { x: 50, y: 36 }, { x: 50, y: 20 },
    // Ring
    { x: 64, y: 76 }, { x: 66, y: 56 }, { x: 67, y: 40 }, { x: 68, y: 26 },
    // Pinky
    { x: 77, y: 80 }, { x: 80, y: 64 }, { x: 82, y: 52 }, { x: 83, y: 42 },
  ];

  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [0, 9], [9, 10], [10, 11], [11, 12],
    [0, 13], [13, 14], [14, 15], [15, 16],
    [0, 17], [17, 18], [18, 19], [19, 20],
    [5, 9], [9, 13], [13, 17],
  ];

  const tipIndices = [4, 8, 12, 16, 20];

  const scaleX = size / 100;
  const scaleY = size / 110;

  return (
    <motion.div
      className={className}
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg
        width={size}
        height={size * 1.1}
        viewBox="0 0 100 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="handGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(124,58,237,0.15)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        {/* Background glow */}
        <circle cx="50" cy="60" r="45" fill="url(#handGlow)" />

        {/* Hand silhouette */}
        <path
          d="M 22,82 C 16,76 10,68 8,55 C 6,42 10,30 14,22 C 18,14 22,16 22,22
             L 22,52 L 32,52 L 32,18 C 32,12 36,10 40,10 C 44,10 48,12 48,18
             L 48,14 C 48,8 52,6 56,6 C 60,6 64,8 64,14 L 64,18
             C 64,12 68,10 72,10 C 76,10 78,13 78,18 L 78,28
             C 78,22 80,20 82,22 C 84,24 84,30 83,42 C 82,54 80,64 77,72
             C 74,80 68,86 62,90 C 56,94 50,96 44,95 C 38,94 28,90 22,82 Z"
          fill="rgba(124,58,237,0.12)"
          stroke="rgba(124,58,237,0.25)"
          strokeWidth={0.8}
        />

        {/* Connections */}
        {connections.map(([a, b], i) => (
          <motion.line
            key={i}
            x1={landmarks[a].x}
            y1={landmarks[a].y}
            x2={landmarks[b].x}
            y2={landmarks[b].y}
            stroke="rgba(124,58,237,0.5)"
            strokeWidth={0.8}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: i * 0.03, duration: 0.4 }}
          />
        ))}

        {/* All landmarks */}
        {landmarks.map((lm, i) => {
          const isTip = tipIndices.includes(i);
          return (
            <motion.g key={i}>
              {isTip && (
                <motion.circle
                  cx={lm.x}
                  cy={lm.y}
                  r={isTip ? 4 : 2.5}
                  fill="rgba(124,58,237,0.15)"
                  animate={{ r: [4, 6, 4] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                />
              )}
              <motion.circle
                cx={lm.x}
                cy={lm.y}
                r={isTip ? 2.5 : 1.8}
                fill={isTip ? "#a78bfa" : "rgba(167,139,250,0.7)"}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth={0.5}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 + i * 0.04, type: "spring", stiffness: 400 }}
              />
            </motion.g>
          );
        })}

        {/* Pinch indicator between thumb and index */}
        <motion.line
          x1={landmarks[4].x}
          y1={landmarks[4].y}
          x2={landmarks[8].x}
          y2={landmarks[8].y}
          stroke="#7c3aed"
          strokeWidth={1.2}
          strokeDasharray="2 2"
          animate={{ opacity: [0.3, 0.9, 0.3] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />

        {/* Pinch label */}
        <motion.text
          x="20"
          y="36"
          fontSize="5"
          fill="rgba(167,139,250,0.8)"
          textAnchor="middle"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        >
          pinch
        </motion.text>

        {/* Scan lines effect */}
        {[20, 40, 60, 80].map((y) => (
          <motion.line
            key={y}
            x1={0}
            y1={y}
            x2={100}
            y2={y}
            stroke="rgba(124,58,237,0.06)"
            strokeWidth={0.5}
          />
        ))}
      </svg>
    </motion.div>
  );
}

/** Decorative floating orb with hand inside */
export function HandOrb({ size = 180, className }: { size?: number; className?: string }) {
  return (
    <div className={className} style={{ width: size, height: size, position: "relative" }}>
      {/* Outer ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-violet-500/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-2 rounded-full border border-blue-500/15"
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />

      {/* Inner glow */}
      <div
        className="absolute inset-4 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
        }}
      />

      {/* Hand SVG centered */}
      <div className="absolute inset-0 flex items-center justify-center">
        <AIHandSVG size={size * 0.65} />
      </div>
    </div>
  );
}
