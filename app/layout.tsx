import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers/Providers";
import { GlobalHandController } from "@/components/gestures/GlobalHandController";
import { VirtualCursor } from "@/components/gestures/VirtualCursor";
import { GesturePanel } from "@/components/gestures/GesturePanel";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HandPuzzle – AI Hand Tracking Puzzle Game",
    template: "%s | HandPuzzle",
  },
  description:
    "Solve jigsaw puzzles using only your hands. AI-powered hand tracking lets you play without touching the screen.",
  keywords: ["puzzle", "hand tracking", "AI", "MediaPipe", "game", "gesture control"],
  authors: [{ name: "HandPuzzle" }],
  creator: "HandPuzzle",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "HandPuzzle",
  },
  openGraph: {
    type: "website",
    title: "HandPuzzle – AI Hand Tracking Puzzle Game",
    description: "Solve puzzles with your hands. No touch required.",
    siteName: "HandPuzzle",
  },
  twitter: {
    card: "summary_large_image",
    title: "HandPuzzle",
    description: "Solve puzzles with AI hand tracking.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050508",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="min-h-screen bg-[#050508] antialiased">
        <Providers>
          {/* Global hand gesture system — works on every page */}
          <GlobalHandController />
          <VirtualCursor />
          <GesturePanel />

          {children}
        </Providers>
      </body>
    </html>
  );
}
