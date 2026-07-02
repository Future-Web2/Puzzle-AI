"use client";

import Link from "next/link";
import { Hand, Github, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-10 px-4">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600">
            <Hand size={16} className="text-white" />
          </div>
          <span className="text-sm font-bold text-white">
            Hand<span className="text-violet-400">Puzzle</span>
          </span>
        </div>

        <div className="flex items-center gap-6 text-sm text-white/40">
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
          <Link href="/settings" className="hover:text-white transition-colors">Settings</Link>
          <Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
        </div>

        <p className="text-sm text-white/30">
          © 2026 HandPuzzle. Powered by Google MediaPipe.
        </p>
      </div>
    </footer>
  );
}
