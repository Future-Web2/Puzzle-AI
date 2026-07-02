import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedBackground } from "@/components/home/AnimatedBackground";
import { Hand, Cpu, Globe, Lock, Zap } from "lucide-react";

export default function AboutPage() {
  return (
    <>
      <AnimatedBackground />
      <Navigation />

      <main className="min-h-screen pt-24 px-4 pb-16">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-glow">
              <Hand size={28} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">About HandPuzzle</h1>
            <p className="mt-3 text-lg text-white/50 max-w-2xl mx-auto">
              A production-ready AI puzzle game that uses Google MediaPipe hand tracking
              to let you solve puzzles without ever touching the screen.
            </p>
          </div>

          <GlassCard padding="lg">
            <h2 className="text-xl font-bold text-white mb-4">How It Works</h2>
            <div className="space-y-4">
              {[
                {
                  icon: "📷",
                  title: "Camera capture",
                  desc: "Your webcam captures video at up to 60 FPS. The feed is processed entirely locally — nothing leaves your device.",
                },
                {
                  icon: "🤖",
                  title: "AI Detection",
                  desc: "Google MediaPipe Hand Landmarker detects 21 precise landmark points on your hand in real time with GPU acceleration.",
                },
                {
                  icon: "✌️",
                  title: "Gesture Recognition",
                  desc: "A pinch gesture (thumb + index finger close together) grabs a puzzle piece. Move your hand to drag it, release to place.",
                },
                {
                  icon: "🎮",
                  title: "Puzzle Game",
                  desc: "Your image is sliced into N×N grid pieces, shuffled, and drawn to a Canvas. Pieces snap when placed correctly.",
                },
              ].map((step) => (
                <div key={step.title} className="flex gap-4">
                  <span className="text-2xl flex-shrink-0">{step.icon}</span>
                  <div>
                    <p className="font-semibold text-white">{step.title}</p>
                    <p className="text-sm text-white/50 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: <Cpu size={20} />,
                title: "Tech Stack",
                items: ["Next.js 15", "TypeScript", "MediaPipe Tasks Vision", "Framer Motion", "Zustand", "Canvas API"],
              },
              {
                icon: <Lock size={20} />,
                title: "Privacy",
                items: ["Camera stays local", "No data uploaded", "No account required", "Offline capable (PWA)", "Zero tracking"],
              },
              {
                icon: <Globe size={20} />,
                title: "Compatibility",
                items: ["Chrome 90+", "Safari 15+", "Edge 90+", "Firefox 90+", "iOS 15+", "Android 10+"],
              },
              {
                icon: <Zap size={20} />,
                title: "Performance",
                items: ["60 FPS target", "GPU-accelerated AI", "WebGL rendering", "Lazy-loaded WASM", "PWA offline"],
              },
            ].map((card) => (
              <GlassCard key={card.title} padding="lg">
                <div className="flex items-center gap-2 mb-4 text-violet-400">
                  {card.icon}
                  <h3 className="font-bold text-white">{card.title}</h3>
                </div>
                <ul className="space-y-1.5">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/60">
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
