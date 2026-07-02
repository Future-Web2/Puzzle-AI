import type { PuzzlePiece, HandCursor } from "@/types";
import type { PuzzleLayout } from "@/lib/game/puzzle";
import { HAND_CONNECTIONS, LANDMARK } from "@/lib/ai/handLandmarker";
import type { HandResult } from "@/types";
import { drawParticles } from "./particles";
import type { Particle } from "@/types";

export interface RenderOptions {
  showGrid: boolean;
  showHandSkeleton: boolean;
  pieceGap: number;
  cornerRadius: number;
}

const DEFAULT_OPTS: RenderOptions = {
  showGrid: true,
  showHandSkeleton: false,
  pieceGap: 3,
  cornerRadius: 8,
};

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  pieces: PuzzlePiece[],
  layout: PuzzleLayout,
  imageBitmap: ImageBitmap | null,
  cursor: HandCursor | null,
  particles: Particle[],
  hands: HandResult[],
  opts: Partial<RenderOptions> = {}
): void {
  const options = { ...DEFAULT_OPTS, ...opts };

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  if (options.showGrid) drawBoardBackground(ctx, layout);
  if (imageBitmap) drawPieces(ctx, pieces, layout, imageBitmap, options);
  drawParticles(ctx, particles);
  if (options.showHandSkeleton && hands.length > 0)
    drawHandSkeletons(ctx, hands, ctx.canvas.width, ctx.canvas.height);
  if (cursor) drawHandCursor(ctx, cursor);
}

function drawBoardBackground(
  ctx: CanvasRenderingContext2D,
  layout: PuzzleLayout
): void {
  const { boardX, boardY, boardWidth, boardHeight, cols, rows, pieceWidth, pieceHeight } = layout;

  // Board background
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  roundRect(ctx, boardX - 4, boardY - 4, boardWidth + 8, boardHeight + 8, 16);
  ctx.fill();

  // Ghost slots
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = boardX + col * pieceWidth;
      const y = boardY + row * pieceHeight;
      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.beginPath();
      roundRect(ctx, x + 2, y + 2, pieceWidth - 4, pieceHeight - 4, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPieces(
  ctx: CanvasRenderingContext2D,
  pieces: PuzzlePiece[],
  layout: PuzzleLayout,
  imageBitmap: ImageBitmap,
  opts: RenderOptions
): void {
  const { pieceWidth, pieceHeight, cols, rows } = layout;
  const gap = opts.pieceGap;
  const r = opts.cornerRadius;

  // Draw non-selected pieces first
  const sorted = [...pieces].sort((a, b) => (a.isSelected ? 1 : b.isSelected ? -1 : 0));

  sorted.forEach((piece) => {
    const { x, y, scale, opacity, isPlaced, isSelected, correctIndex } = piece;
    const pw = pieceWidth - gap * 2;
    const ph = pieceHeight - gap * 2;

    // Source region in original image
    const srcCol = correctIndex % cols;
    const srcRow = Math.floor(correctIndex / cols);
    const srcX = (srcCol / cols) * imageBitmap.width;
    const srcY = (srcRow / rows) * imageBitmap.height;
    const srcW = imageBitmap.width / cols;
    const srcH = imageBitmap.height / rows;

    ctx.save();
    ctx.globalAlpha = opacity * (isSelected ? 0.9 : 1);

    if (isSelected) {
      ctx.translate(x + pieceWidth / 2, y + pieceHeight / 2);
      ctx.scale(scale * 1.05, scale * 1.05);
      ctx.translate(-(x + pieceWidth / 2), -(y + pieceHeight / 2));
    }

    // Clip to rounded rect
    ctx.beginPath();
    roundRect(ctx, x + gap, y + gap, pw, ph, r);
    ctx.clip();

    // Draw image segment
    ctx.drawImage(
      imageBitmap,
      srcX, srcY, srcW, srcH,
      x + gap, y + gap, pw, ph
    );

    // Overlay effects
    if (isPlaced && !isSelected) {
      // Green tint flash when placed
      ctx.fillStyle = "rgba(16, 185, 129, 0.15)";
      ctx.fillRect(x + gap, y + gap, pw, ph);
    }

    ctx.restore();

    // Border
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x + gap, y + gap, pw, ph, r);

    if (isSelected) {
      ctx.strokeStyle = "rgba(124, 58, 237, 0.9)";
      ctx.lineWidth = 3;
      // Glow
      ctx.shadowColor = "rgba(124, 58, 237, 0.8)";
      ctx.shadowBlur = 20;
    } else if (isPlaced) {
      ctx.strokeStyle = "rgba(16, 185, 129, 0.6)";
      ctx.lineWidth = 2;
    } else {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 1;
    }
    ctx.stroke();
    ctx.restore();

    // Piece number (debug / hint)
    // ctx.fillStyle = "rgba(255,255,255,0.4)";
    // ctx.font = `${Math.min(pw, ph) * 0.2}px monospace`;
    // ctx.fillText(String(correctIndex), x + gap + 4, y + gap + 16);
  });
}

function drawHandSkeletons(
  ctx: CanvasRenderingContext2D,
  hands: HandResult[],
  width: number,
  height: number
): void {
  hands.forEach((hand) => {
    const lms = hand.landmarks;

    // Connections
    ctx.save();
    ctx.strokeStyle = "rgba(124, 58, 237, 0.7)";
    ctx.lineWidth = 2;
    HAND_CONNECTIONS.forEach(([a, b]) => {
      const la = lms[a], lb = lms[b];
      ctx.beginPath();
      ctx.moveTo((1 - la.x) * width, la.y * height);
      ctx.lineTo((1 - lb.x) * width, lb.y * height);
      ctx.stroke();
    });

    // Landmarks
    lms.forEach((lm, i) => {
      const x = (1 - lm.x) * width;
      const y = lm.y * height;
      const isTip = [4, 8, 12, 16, 20].includes(i);
      ctx.fillStyle = isTip ? "#7c3aed" : "rgba(255,255,255,0.8)";
      ctx.beginPath();
      ctx.arc(x, y, isTip ? 6 : 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });
}

export function drawHandCursor(
  ctx: CanvasRenderingContext2D,
  cursor: HandCursor
): void {
  if (!cursor.isVisible) return;
  const { x, y, isPinching, pinchStrength } = cursor;

  // Trail
  cursor.trailPoints.forEach((pt, i) => {
    const alpha = (pt.alpha * (i + 1)) / cursor.trailPoints.length;
    ctx.save();
    ctx.globalAlpha = alpha * 0.4;
    ctx.fillStyle = isPinching ? "#7c3aed" : "#3b82f6";
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6 * (i / cursor.trailPoints.length), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.save();

  if (isPinching) {
    // Pinch animation: contracting rings
    const size = 24 - pinchStrength * 12;
    ctx.shadowColor = "rgba(124, 58, 237, 0.9)";
    ctx.shadowBlur = 30;

    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(124, 58, 237, 0.3)";
    ctx.beginPath();
    ctx.arc(x, y, size * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Pinch indicator lines
    const len = 10;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    [0, 90, 180, 270].forEach((angle) => {
      const rad = (angle * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(rad) * (size + 4), y + Math.sin(rad) * (size + 4));
      ctx.lineTo(x + Math.cos(rad) * (size + 4 + len), y + Math.sin(rad) * (size + 4 + len));
      ctx.stroke();
    });
  } else {
    // Point cursor
    ctx.shadowColor = "rgba(59, 130, 246, 0.8)";
    ctx.shadowBlur = 20;

    ctx.strokeStyle = "rgba(59, 130, 246, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(59, 130, 246, 0.4)";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawLoadingOverlay(
  ctx: CanvasRenderingContext2D,
  message: string,
  progress?: number
): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(5, 5, 8, 0.85)";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "bold 22px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(message, width / 2, height / 2 - 20);

  if (progress !== undefined) {
    const bw = 200, bh = 6;
    const bx = width / 2 - bw / 2;
    const by = height / 2 + 10;
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    roundRect(ctx, bx, by, bw, bh, 3);
    ctx.fill();
    ctx.fillStyle = "#7c3aed";
    ctx.beginPath();
    roundRect(ctx, bx, by, bw * progress, bh, 3);
    ctx.fill();
  }
}
