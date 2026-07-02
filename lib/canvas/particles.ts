import type { Particle } from "@/types";

let particleIdCounter = 0;

export function createParticle(
  x: number,
  y: number,
  color: string,
  options: Partial<Particle> = {}
): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 2 + Math.random() * 6;
  return {
    id: particleIdCounter++,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 3,
    radius: 3 + Math.random() * 4,
    color,
    alpha: 1,
    decay: 0.015 + Math.random() * 0.02,
    gravity: 0.15,
    life: 1,
    maxLife: 1,
    ...options,
  };
}

export function createBurst(
  x: number,
  y: number,
  count = 20,
  colors = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ec4899"]
): Particle[] {
  return Array.from({ length: count }, () =>
    createParticle(x, y, colors[Math.floor(Math.random() * colors.length)])
  );
}

export function createPlacementEffect(
  x: number,
  y: number,
  pieceWidth: number,
  pieceHeight: number
): Particle[] {
  const particles: Particle[] = [];
  const cx = x + pieceWidth / 2;
  const cy = y + pieceHeight / 2;
  const colors = ["#10b981", "#34d399", "#6ee7b7"];

  for (let i = 0; i < 12; i++) {
    particles.push(
      createParticle(cx, cy, colors[Math.floor(Math.random() * colors.length)], {
        radius: 4 + Math.random() * 3,
        decay: 0.02,
      })
    );
  }
  return particles;
}

export function createVictoryBurst(
  canvasWidth: number,
  canvasHeight: number
): Particle[] {
  const particles: Particle[] = [];
  const colors = ["#7c3aed", "#3b82f6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4"];
  const origins = [
    { x: 0, y: canvasHeight },
    { x: canvasWidth, y: canvasHeight },
    { x: canvasWidth / 2, y: canvasHeight },
    { x: canvasWidth / 4, y: canvasHeight },
    { x: (canvasWidth * 3) / 4, y: canvasHeight },
  ];

  origins.forEach(({ x, y }) => {
    for (let i = 0; i < 30; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
      const speed = 8 + Math.random() * 12;
      particles.push({
        id: particleIdCounter++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.008 + Math.random() * 0.01,
        gravity: 0.25,
        life: 1,
        maxLife: 1,
      });
    }
  });

  return particles;
}

export function updateParticles(particles: Particle[]): Particle[] {
  return particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + p.gravity,
      vx: p.vx * 0.99,
      alpha: p.alpha - p.decay,
      life: p.alpha - p.decay,
      radius: p.radius * 0.995,
    }))
    .filter((p) => p.alpha > 0 && p.radius > 0.5);
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[]
): void {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Glow
    ctx.globalAlpha = Math.max(0, p.alpha * 0.3);
    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
    grd.addColorStop(0, p.color);
    grd.addColorStop(1, "transparent");
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}
