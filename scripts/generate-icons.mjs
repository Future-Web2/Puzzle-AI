// Run with: node scripts/generate-icons.mjs
// Generates placeholder icons using canvas (requires canvas package or use Node built-in)
// For production, replace with real icons

import { createCanvas } from "canvas";
import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "../public/icons");
mkdirSync(outDir, { recursive: true });

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#7c3aed");
  grad.addColorStop(1, "#3b82f6");
  ctx.fillStyle = grad;
  ctx.roundRect(0, 0, size, size, size * 0.2);
  ctx.fill();

  // Hand icon (simplified)
  ctx.fillStyle = "white";
  ctx.font = `bold ${size * 0.5}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✋", size / 2, size / 2);

  return canvas.toBuffer("image/png");
}

try {
  writeFileSync(join(outDir, "icon-192.png"), generateIcon(192));
  writeFileSync(join(outDir, "icon-512.png"), generateIcon(512));
  console.log("Icons generated successfully");
} catch {
  console.log("canvas package not available, skipping icon generation");
  console.log("Please add icons manually to public/icons/");
}
