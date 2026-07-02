"use client";

import { motion } from "framer-motion";
import { Hand, Zap, Globe, Trophy, Camera, Layers } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

const features = [
  {
    icon: Hand,
    color: "from-violet-500 to-purple-600",
    glow: "rgba(124,58,237,0.3)",
    title: "AI Hand Tracking",
    desc: "Google MediaPipe detects 21 hand landmarks in real-time. No controllers, no touching – just your hand.",
  },
  {
    icon: Zap,
    color: "from-amber-400 to-orange-500",
    glow: "rgba(245,158,11,0.3)",
    title: "60 FPS Smooth",
    desc: "GPU-accelerated rendering with Canvas API keeps everything buttery smooth even on mobile.",
  },
  {
    icon: Layers,
    color: "from-blue-500 to-cyan-500",
    glow: "rgba(59,130,246,0.3)",
    title: "6 Difficulty Levels",
    desc: "From 2×2 for beginners to 6×6 for masters. Upload any image and create your own puzzle.",
  },
  {
    icon: Globe,
    color: "from-emerald-500 to-teal-500",
    glow: "rgba(16,185,129,0.3)",
    title: "Universal Platform",
    desc: "Works on desktop, mobile, Telegram Mini App, and installs as a PWA for offline play.",
  },
  {
    icon: Camera,
    color: "from-pink-500 to-rose-500",
    glow: "rgba(236,72,153,0.3)",
    title: "Any Camera",
    desc: "Front camera, rear camera, 720p or 1080p. Automatic lighting compensation for low-light.",
  },
  {
    icon: Trophy,
    color: "from-yellow-400 to-amber-500",
    glow: "rgba(251,191,36,0.3)",
    title: "Leaderboards",
    desc: "Compete globally, unlock achievements, share scores on Telegram. Track every stat.",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", damping: 20, stiffness: 100 } },
};

export function Features() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-16 text-center">
          <motion.p
            className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Why Hand Puzzle
          </motion.p>
          <motion.h2
            className="text-4xl font-bold text-white sm:text-5xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Built for the future of{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              interaction
            </span>
          </motion.h2>
        </div>

        {/* Feature grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((f) => (
            <motion.div key={f.title} variants={cardVariant}>
              <GlassCard hover padding="lg" className="h-full">
                <div
                  className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} shadow-lg`}
                  style={{ boxShadow: `0 8px 20px ${f.glow}` }}
                >
                  <f.icon size={22} className="text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
