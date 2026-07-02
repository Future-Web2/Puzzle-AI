"use client";

import {
  useRef,
  useEffect,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useGameStore } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useHandTracking } from "@/hooks/useHandTracking";
import { useCamera } from "@/hooks/useCamera";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSound } from "@/hooks/useSound";
import {
  createPuzzle,
  shufflePuzzle,
  getPieceAt,
  checkPiecePlacement,
  isPuzzleSolved,
  calculateProgress,
  calculateStars,
  calculateAccuracy,
  getSlotPosition,
  lerp,
} from "@/lib/game/puzzle";
import type { PuzzleLayout } from "@/lib/game/puzzle";
import {
  renderFrame,
  drawLoadingOverlay,
} from "@/lib/canvas/renderer";
import {
  createBurst,
  createPlacementEffect,
  createVictoryBurst,
  updateParticles,
} from "@/lib/canvas/particles";
import { urlToImageBitmap } from "@/lib/game/imageProcessor";
import { generateId } from "@/lib/utils";
import type { HandCursor, Particle, PuzzlePiece, GridSize } from "@/types";
import { VictoryScreen } from "./VictoryScreen";
import { useLeaderboardStore } from "@/store/leaderboardStore";
import type { GameResult } from "@/types";

interface GameCanvasProps {
  imageDataUrl: string;
  onExit: () => void;
  onRestart: () => void;
}

export interface GameCanvasHandle {
  restart: () => void;
}

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(
  ({ imageDataUrl, onExit, onRestart }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const imageBitmapRef = useRef<ImageBitmap | null>(null);
    const layoutRef = useRef<PuzzleLayout | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const cursorRef = useRef<HandCursor>({
      x: 0, y: 0, isPinching: false, pinchStrength: 0,
      isVisible: false, trailPoints: [],
    });
    const draggingIdRef = useRef<number | null>(null);
    const lastPinchRef = useRef(false);
    const showVictoryRef = useRef(false);
    const [showVictory, setShowVictory] = useState(false);
    const [unlockedAchievements, setUnlockedAchievements] = useState<
      { title: string; icon: string }[]
    >([]);
    const [isReady, setIsReady] = useState(false);

    const {
      settings: { camera: camSettings, hand: handSettings, showFPS },
    } = useSettingsStore();
    const gameStore = useGameStore();
    const { addResult } = useLeaderboardStore();
    const { play, startAmbient, stopAmbient } = useSound();

    const { videoRef, isReady: camReady, startCamera, stopCamera } = useCamera({
      facing: camSettings.facing,
      resolution: camSettings.resolution,
    });

    const canvasDimensions = useRef({ width: 1280, height: 720 });

    const { state: handState, gesture, detectFrame } = useHandTracking({
      numHands: handSettings.numHands,
      pinchThreshold: handSettings.pinchThreshold,
      smoothing: handSettings.smoothing,
      canvasWidth: canvasDimensions.current.width,
      canvasHeight: canvasDimensions.current.height,
      mirrored: camSettings.mirrored,
      enabled: true,
    });

    const initPuzzle = useCallback(async () => {
      const canvas = canvasRef.current;
      if (!canvas || !imageDataUrl) return;

      setIsReady(false);
      gameStore.setStatus("loading");

      try {
        const bitmap = await urlToImageBitmap(imageDataUrl);
        imageBitmapRef.current = bitmap;

        const layout = createPuzzle(
          gameStore.gridSize,
          canvas.width,
          canvas.height,
          20
        );
        const shuffled = shufflePuzzle(layout.pieces, layout);
        layoutRef.current = layout;

        gameStore.setPieces(shuffled);
        gameStore.start();
        setIsReady(true);
        startAmbient();
      } catch {
        gameStore.setStatus("idle");
      }
    }, [imageDataUrl, gameStore, startAmbient]);

    useImperativeHandle(ref, () => ({
      restart: () => initPuzzle(),
    }));

    // Resize canvas to container
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const resize = () => {
        const { width, height } = container.getBoundingClientRect();
        canvas.width = width;
        canvas.height = height;
        canvasDimensions.current = { width, height };
        if (isReady) initPuzzle();
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);
      return () => ro.disconnect();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      startCamera({ facing: camSettings.facing });
      return () => {
        stopCamera();
        stopAmbient();
      };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      if (camReady) initPuzzle();
    }, [camReady]); // eslint-disable-line react-hooks/exhaustive-deps

    // Handle dragging via gesture
    useEffect(() => {
      if (!gesture || !layoutRef.current || gameStore.status !== "playing") return;

      const { isPinching, cursorX, cursorY, pinchStrength } = gesture;
      const layout = layoutRef.current;
      const pieces = gameStore.pieces;

      // Update cursor
      const cursor = cursorRef.current;
      cursor.x = cursorX;
      cursor.y = cursorY;
      cursor.isPinching = isPinching;
      cursor.pinchStrength = pinchStrength;
      cursor.isVisible = true;

      // Add trail point
      cursor.trailPoints.unshift({ x: cursorX, y: cursorY, alpha: 1 });
      if (cursor.trailPoints.length > 8) cursor.trailPoints.pop();
      cursor.trailPoints.forEach((pt, i) => { pt.alpha = 1 - i / cursor.trailPoints.length; });

      // Pinch start → grab piece
      if (isPinching && !lastPinchRef.current && draggingIdRef.current === null) {
        const hit = getPieceAt(pieces, cursorX, cursorY, layout.pieceWidth, layout.pieceHeight);
        if (hit && !hit.isPlaced) {
          draggingIdRef.current = hit.id;
          gameStore.updatePiece(hit.id, { isSelected: true, scale: 1.05 });
          play("pick");
        }
        lastPinchRef.current = true;
      }

      // Pinch held → move piece
      if (isPinching && draggingIdRef.current !== null) {
        const piece = pieces.find((p) => p.id === draggingIdRef.current);
        if (piece) {
          gameStore.updatePiece(draggingIdRef.current, {
            x: cursorX - layout.pieceWidth / 2,
            y: cursorY - layout.pieceHeight / 2,
          });
        }
      }

      // Pinch end → drop piece
      if (!isPinching && lastPinchRef.current && draggingIdRef.current !== null) {
        const draggedId = draggingIdRef.current;
        const piece = pieces.find((p) => p.id === draggedId);

        if (piece) {
          const result = checkPiecePlacement(
            piece,
            cursorX,
            cursorY,
            layout
          );

          if (result) {
            const { slotIndex, position } = result;
            // Check if another piece is in that slot
            const occupant = pieces.find(
              (p) => p.id !== draggedId && p.currentIndex === slotIndex
            );

            if (occupant && !occupant.isPlaced) {
              // Swap
              const draggedPos = getSlotPosition(piece.currentIndex, layout);
              gameStore.updatePiece(occupant.id, {
                currentIndex: piece.currentIndex,
                x: draggedPos.x,
                y: draggedPos.y,
                targetX: draggedPos.x,
                targetY: draggedPos.y,
                isPlaced: occupant.correctIndex === piece.currentIndex,
              });
            }

            gameStore.updatePiece(draggedId, {
              currentIndex: slotIndex,
              x: position.x,
              y: position.y,
              targetX: position.x,
              targetY: position.y,
              isSelected: false,
              scale: 1,
              isPlaced: piece.correctIndex === slotIndex,
            });

            if (piece.correctIndex === slotIndex) {
              play("snap");
              particlesRef.current.push(
                ...createPlacementEffect(position.x, position.y, layout.pieceWidth, layout.pieceHeight)
              );
            } else {
              play("drop");
            }

            gameStore.incrementMoves();
            gameStore.updateProgress();

            // Check win
            const updatedPieces = gameStore.pieces.map((p) =>
              p.id === draggedId
                ? { ...p, currentIndex: slotIndex, isPlaced: piece.correctIndex === slotIndex }
                : p
            );
            if (isPuzzleSolved(updatedPieces)) {
              handleVictory(updatedPieces);
            }
          } else {
            // Snap back
            const origPos = getSlotPosition(piece.currentIndex, layout);
            gameStore.updatePiece(draggedId, {
              x: origPos.x,
              y: origPos.y,
              isSelected: false,
              scale: 1,
            });
            play("wrong");
          }
        }

        draggingIdRef.current = null;
        lastPinchRef.current = false;
      }

      if (!isPinching) {
        lastPinchRef.current = false;
      }
    }, [gesture, gameStore.status]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleVictory = useCallback(
      (pieces: PuzzlePiece[]) => {
        if (showVictoryRef.current) return;
        showVictoryRef.current = true;

        const canvas = canvasRef.current;
        if (canvas) {
          particlesRef.current.push(...createVictoryBurst(canvas.width, canvas.height));
        }

        play("victory");
        stopAmbient();
        gameStore.complete();

        const elapsed = gameStore.elapsedTime;
        const stars = calculateStars(elapsed, gameStore.moves, gameStore.gridSize as GridSize);
        const acc = calculateAccuracy(gameStore.moves, pieces.length);

        const result: GameResult = {
          id: generateId(),
          mode: gameStore.mode,
          gridSize: gameStore.gridSize as GridSize,
          moves: gameStore.moves,
          time: elapsed,
          score: gameStore.score,
          accuracy: acc,
          stars,
          completedAt: Date.now(),
        };

        const newAchievements = addResult(result);
        setUnlockedAchievements(newAchievements);
        setTimeout(() => setShowVictory(true), 800);
      },
      [gameStore, play, stopAmbient, addResult]
    );

    // Main render loop
    useGameLoop((dt) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const video = videoRef.current;
      if (!canvas || !ctx || !imageBitmapRef.current || !layoutRef.current) return;

      // Run hand detection
      if (video && camReady && gameStore.status === "playing") {
        detectFrame(video);
      }

      // Update particles
      particlesRef.current = updateParticles(particlesRef.current);

      if (gameStore.status === "loading") {
        drawLoadingOverlay(ctx, "Preparing puzzle...");
        return;
      }

      // Draw video background
      if (video && camReady && camSettings.showFeed) {
        ctx.save();
        if (camSettings.mirrored) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.globalAlpha = 0.35;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      renderFrame(
        ctx,
        gameStore.pieces,
        layoutRef.current,
        imageBitmapRef.current,
        cursorRef.current,
        particlesRef.current,
        handState.hands,
        {
          showGrid: true,
          showHandSkeleton: false,
          pieceGap: 3,
          cornerRadius: 8,
        }
      );
    }, gameStore.status === "playing");

    return (
      <div ref={containerRef} className="relative w-full h-full bg-surface-900">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ touchAction: "none" }}
        />

        {/* Hidden video for camera */}
        <video
          ref={videoRef}
          className="absolute opacity-0 pointer-events-none"
          playsInline
          muted
          autoPlay
          style={{ width: 1, height: 1 }}
        />

        {showVictory && (
          <VictoryScreen
            time={gameStore.elapsedTime}
            moves={gameStore.moves}
            score={gameStore.score}
            gridSize={gameStore.gridSize as GridSize}
            onPlayAgain={() => {
              setShowVictory(false);
              showVictoryRef.current = false;
              onRestart();
            }}
            onHome={onExit}
            onLeaderboard={() => {
              window.location.href = "/leaderboard";
            }}
            unlockedAchievements={unlockedAchievements}
          />
        )}
      </div>
    );
  }
);

GameCanvas.displayName = "GameCanvas";
