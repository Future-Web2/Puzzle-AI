import type { PuzzlePiece, GridSize } from "@/types";

export interface PuzzleLayout {
  pieces: PuzzlePiece[];
  pieceWidth: number;
  pieceHeight: number;
  cols: number;
  rows: number;
  boardX: number;
  boardY: number;
  boardWidth: number;
  boardHeight: number;
}

export function createPuzzle(
  gridSize: GridSize,
  canvasWidth: number,
  canvasHeight: number,
  padding = 40
): PuzzleLayout {
  const cols = gridSize;
  const rows = gridSize;
  const total = cols * rows;

  const boardWidth = canvasWidth - padding * 2;
  const boardHeight = canvasHeight - padding * 2;
  const pieceWidth = boardWidth / cols;
  const pieceHeight = boardHeight / rows;
  const boardX = padding;
  const boardY = padding;

  // Create pieces in solved order
  const pieces: PuzzlePiece[] = Array.from({ length: total }, (_, i) => ({
    id: i,
    correctIndex: i,
    currentIndex: i,
    x: boardX + (i % cols) * pieceWidth,
    y: boardY + Math.floor(i / cols) * pieceHeight,
    targetX: boardX + (i % cols) * pieceWidth,
    targetY: boardY + Math.floor(i / cols) * pieceHeight,
    isPlaced: false,
    isSelected: false,
    animating: false,
    scale: 1,
    rotation: 0,
    opacity: 1,
  }));

  return {
    pieces,
    pieceWidth,
    pieceHeight,
    cols,
    rows,
    boardX,
    boardY,
    boardWidth,
    boardHeight,
  };
}

export function shufflePuzzle(
  pieces: PuzzlePiece[],
  layout: PuzzleLayout,
  seed?: number
): PuzzlePiece[] {
  const indices = pieces.map((_, i) => i);

  // Seeded Fisher-Yates shuffle
  let s = seed ?? Date.now();
  const rand = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const { boardX, boardY, pieceWidth, pieceHeight, cols } = layout;

  return pieces.map((piece, originalI) => {
    const newIndex = indices[originalI];
    const newCol = newIndex % cols;
    const newRow = Math.floor(newIndex / cols);
    const targetX = boardX + newCol * pieceWidth;
    const targetY = boardY + newRow * pieceHeight;
    return {
      ...piece,
      currentIndex: newIndex,
      x: targetX,
      y: targetY,
      targetX,
      targetY,
      isPlaced: false,
    };
  });
}

export function getPieceAt(
  pieces: PuzzlePiece[],
  x: number,
  y: number,
  pieceWidth: number,
  pieceHeight: number
): PuzzlePiece | null {
  // Search in reverse order so top-rendered pieces get priority
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];
    if (p.isPlaced && !p.isSelected) continue;
    if (
      x >= p.x && x <= p.x + pieceWidth &&
      y >= p.y && y <= p.y + pieceHeight
    ) {
      return p;
    }
  }
  return null;
}

export function getSlotAt(
  x: number,
  y: number,
  layout: PuzzleLayout
): number | null {
  const { boardX, boardY, pieceWidth, pieceHeight, cols, rows } = layout;
  const col = Math.floor((x - boardX) / pieceWidth);
  const row = Math.floor((y - boardY) / pieceHeight);
  if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
  return row * cols + col;
}

export function getSlotPosition(
  slotIndex: number,
  layout: PuzzleLayout
): { x: number; y: number } {
  const { boardX, boardY, pieceWidth, pieceHeight, cols } = layout;
  const col = slotIndex % cols;
  const row = Math.floor(slotIndex / cols);
  return { x: boardX + col * pieceWidth, y: boardY + row * pieceHeight };
}

export function checkPiecePlacement(
  piece: PuzzlePiece,
  dropX: number,
  dropY: number,
  layout: PuzzleLayout
): { slotIndex: number; position: { x: number; y: number } } | null {
  const slotIndex = getSlotAt(dropX, dropY, layout);
  if (slotIndex === null) return null;
  const position = getSlotPosition(slotIndex, layout);
  return { slotIndex, position };
}

export function isPuzzleSolved(pieces: PuzzlePiece[]): boolean {
  return pieces.every((p) => p.correctIndex === p.currentIndex);
}

export function calculateProgress(pieces: PuzzlePiece[]): number {
  const placed = pieces.filter((p) => p.isPlaced).length;
  return placed / pieces.length;
}

export function calculateAccuracy(moves: number, total: number): number {
  const minMoves = total - 1;
  return Math.max(0, Math.min(100, Math.round((minMoves / Math.max(moves, minMoves)) * 100)));
}

// Clamp a value between min and max
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function calculateStars(time: number, moves: number, gridSize: GridSize): number {
  const total = gridSize * gridSize;
  const targetTime = total * 15000; // 15s per piece
  const targetMoves = total * 3;

  const timeScore = Math.max(0, 1 - time / (targetTime * 2));
  const moveScore = Math.max(0, 1 - moves / (targetMoves * 2));
  const combined = (timeScore + moveScore) / 2;

  if (combined > 0.8) return 3;
  if (combined > 0.5) return 2;
  return 1;
}
