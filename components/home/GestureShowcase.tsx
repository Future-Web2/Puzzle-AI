"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { AIHandSVG } from "@/components/illustrations/AIHandSVG";
import { PuzzlePieceSVG } from "@/components/illustrations/PuzzlePieceSVG";

const GESTURES = [
  {
    emoji: "👆",
    title: "Point to Navigate",
    desc: "Move your index finger to control the cursor across the entire site — no mouse needed.",
    color: "from-violet-600 to-purple-600",
    glow: "rgba(124,58,237,0.35)",
    demo: "point",
  },
  {
    emoji: "🤏",
    title: "Pinch to Click",
    desc: "Bring your thumb and index finger together to click any button, link or element.",
    color: "from-blue-600 to-cyan-600",
    glow: "rgba(59,130,246,0.35)",
    demo: "pinch",
  },
  {
    emoji: "✋",
    title: "Open Hand to Scroll",
    desc: "Spread your hand open and move it up or down to scroll any page smoothly.",
    color: "from-emerald-600 to-teal-600",
    glow: "rgba(16,185,129,0.35)",
    demo: "scroll",
  },
  {
    emoji: "✊",
    title: "Fist to Swipe",
    desc: "Close your fist and swipe left or right to navigate between pages.",
    color: "from-amber-500 to-orange-600",
    glow: "rgba(245,158,11,0.35)",
    demo: "swipe",
  },
];

function GestureDemo({ type }: { type: string }) {
  if (type === "pinch") {
    return (
      <div className="flex items-center justify-center h-24">
        <div className="relative">
          {/* Thumb */}
          <motion.div
            className="absolute w-4 h-10 rounded-full bg-violet-400"
            style={{ left: -20, top: 0 }}
            animate={{ x: [0, 14, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Index */}
          <motion.div
            className="absolute w-3 h-12 rounded-full bg-violet-300"
            style={{ left: 6, top: -6 }}
            animate={{ x: [0, -12, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Pinch ring */}
          <motion.div
            className="absolute -inset-2 rounded-full border-2 border-violet-400"
            animate={{ scale: [1, 0.6, 1], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </div>
      </div>
    );
  }

  if (type === "scroll") {
    return (
      <div className="flex items-center justify-center h-24">
        <motion.div
          className="flex flex-col items-center gap-1"
          animate={{ y: [-12, 12, -12] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-24 h-0.5 rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent"
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.div>
      </div>
    );
  }

  if (type === "swipe") {
    return (
      <div className="flex items-center justify-center h-24 overflow-hidden">
        <motion.div
          className="flex items-center gap-2"
          animate={{ x: [-40, 40, -40] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div
            className="h-0.5 w-12 rounded-full bg-amber-500/60"
            animate={{ scaleX: [0.3, 1, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <div className="h-10 w-10 rounded-full bg-amber-500/20 border-2 border-amber-500/60 flex items-center justify-center text-amber-400 text-lg">
            ✊
          </div>
        </motion.div>
      </div>
    );
  }

  // Point
  return (
    <div className="flex items-center justify-center h-24">
      <motion.div
        className="relative"
        animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="h-10 w-10 rounded-full border-2 border-violet-400/80 flex items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-violet-500" />
        </div>
        {[1, 2].map((r) => (
          <motion.div
            key={r}
            className="absolute inset-0 rounded-full border border-violet-400/40"
            animate={{ scale: [1, 1 + r * 0.5], opacity: [0.5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: r * 0.3 }}
          />
        ))}
      </motion.div>
    </div>
  );
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const card = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", damping: 20, stiffness: 120 } },
};

export function GestureShowcase() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <motion.p
            className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Full Hand Control
          </motion.p>
          <motion.h2
            className="text-4xl font-bold text-white sm:text-5xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Control the{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              entire website
            </span>
            {" "}with gestures
          </motion.h2>
          <motion.p
            className="mt-4 text-white/50 max-w-xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
          >
            Enable hand tracking and navigate everything — menus, buttons, scrolling —
            without ever touching your keyboard or mouse.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left: large illustration */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 20 }}
          >
            <GlassCard
              padding="xl"
              glow
              glowColor="rgba(124,58,237,0.25)"
              className="h-full flex flex-col items-center justify-center min-h-[340px]"
            >
              <div className="relative">
                <motion.div
                  className="absolute -inset-12 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
                  }}
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <AIHandSVG size={220} />
              </div>
              <div className="mt-6 text-center">
                <p className="text-lg font-bold text-white">21 Landmarks Tracked</p>
                <p className="mt-1 text-sm text-white/50">
                  Real-time at 60 FPS via GPU
                </p>
              </div>
            </GlassCard>
          </motion.div>

          {/* Right: gesture cards */}
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-2 gap-4"
          >
            {GESTURES.map((g) => (
              <motion.div key={g.title} variants={card}>
                <GlassCard
                  padding="md"
                  className="h-full flex flex-col"
                  style={{
                    boxShadow: `0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)`,
                  }}
                >
                  <div
                    className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${g.color} text-2xl shadow-md`}
                    style={{ boxShadow: `0 4px 14px ${g.glow}` }}
                  >
                    {g.emoji}
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{g.title}</h3>
                  <p className="text-xs text-white/45 leading-relaxed flex-1">{g.desc}</p>
                  <div className="mt-3 border-t border-white/[0.06] pt-3">
                    <GestureDemo type={g.demo} />
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom row: floating puzzle pieces */}
        <motion.div
          className="mt-10 flex justify-center gap-6 flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <PuzzlePieceSVG
              key={i}
              size={48}
              color={`url(#puzzleGrad${i})`}
              glowColor={[
                "rgba(124,58,237,0.4)",
                "rgba(59,130,246,0.4)",
                "rgba(16,185,129,0.4)",
                "rgba(249,115,22,0.4)",
                "rgba(236,72,153,0.4)",
                "rgba(245,158,11,0.4)",
              ][i]}
              animated
              delay={i * 0.3}
              tabs={
                ([
                  { top: 1, right: -1, bottom: -1, left: 1 },
                  { top: -1, right: 1, bottom: 1, left: -1 },
                  { top: 1, right: 1, bottom: -1, left: -1 },
                  { top: -1, right: -1, bottom: 1, left: 1 },
                  { top: 1, right: -1, bottom: 1, left: -1 },
                  { top: -1, right: 1, bottom: -1, left: 1 },
                ] as const)[i]
              }
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
