import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { Features } from "@/components/home/Features";
import { GestureShowcase } from "@/components/home/GestureShowcase";
import { AnimatedBackground } from "@/components/home/AnimatedBackground";

export default function HomePage() {
  return (
    <>
      <AnimatedBackground />
      <Navigation />
      <main>
        <Hero />
        <GestureShowcase />
        <Features />
      </main>
      <Footer />
    </>
  );
}
