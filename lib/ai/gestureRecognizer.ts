import type { Landmark, GestureState, HandResult } from "@/types";
import { LANDMARK, landmarkDistance, landmarkToCanvas } from "./handLandmarker";

export interface GestureConfig {
  pinchThreshold: number;
  smoothing: number;
  canvasWidth: number;
  canvasHeight: number;
  mirrored: boolean;
}

const DEFAULT_CONFIG: GestureConfig = {
  pinchThreshold: 0.06,
  smoothing: 0.5,
  canvasWidth: 1280,
  canvasHeight: 720,
  mirrored: true,
};

let smoothedX = 0.5;
let smoothedY = 0.5;

export function detectGesture(
  hand: HandResult,
  config: Partial<GestureConfig> = {}
): GestureState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const { landmarks } = hand;

  const thumbTip = landmarks[LANDMARK.THUMB_TIP];
  const indexTip = landmarks[LANDMARK.INDEX_TIP];
  const middleTip = landmarks[LANDMARK.MIDDLE_TIP];
  const ringTip = landmarks[LANDMARK.RING_TIP];
  const pinkyTip = landmarks[LANDMARK.PINKY_TIP];
  const wrist = landmarks[LANDMARK.WRIST];
  const indexMCP = landmarks[LANDMARK.INDEX_MCP];
  const middleMCP = landmarks[LANDMARK.MIDDLE_MCP];

  // Pinch: distance between thumb tip and index tip
  const pinchDist = landmarkDistance(thumbTip, indexTip);
  const isPinching = pinchDist < cfg.pinchThreshold;
  const pinchStrength = Math.max(0, 1 - pinchDist / cfg.pinchThreshold);

  // Cursor position: midpoint of thumb and index when pinching, else index tip
  const cursorNormX = isPinching
    ? (thumbTip.x + indexTip.x) / 2
    : indexTip.x;
  const cursorNormY = isPinching
    ? (thumbTip.y + indexTip.y) / 2
    : indexTip.y;

  // Smooth cursor movement
  const alpha = 1 - cfg.smoothing;
  smoothedX = smoothedX + alpha * (cursorNormX - smoothedX);
  smoothedY = smoothedY + alpha * (cursorNormY - smoothedY);

  const canvasPos = landmarkToCanvas(
    { x: smoothedX, y: smoothedY, z: 0 },
    cfg.canvasWidth,
    cfg.canvasHeight,
    cfg.mirrored
  );

  // Detect pointing: index extended, others curled
  const handHeight = landmarkDistance(wrist, indexMCP);
  const isIndexExtended = indexTip.y < indexMCP.y - handHeight * 0.3;
  const isMiddleCurled = middleTip.y > middleMCP.y;
  const isPointing = isIndexExtended && isMiddleCurled && !isPinching;

  // Detect open hand: all fingers extended
  const fingerTips = [indexTip, middleTip, ringTip, pinkyTip];
  const fingerMCPs = [
    landmarks[LANDMARK.INDEX_MCP],
    landmarks[LANDMARK.MIDDLE_MCP],
    landmarks[LANDMARK.RING_MCP],
    landmarks[LANDMARK.PINKY_MCP],
  ];
  const extendedCount = fingerTips.filter(
    (tip, i) => tip.y < fingerMCPs[i].y
  ).length;
  const isOpenHand = extendedCount >= 3;

  // Detect fist: no fingers extended
  const isFist = extendedCount === 0;

  return {
    isPinching,
    isPointing,
    isFist,
    isOpenHand,
    cursorX: canvasPos.x,
    cursorY: canvasPos.y,
    pinchStrength,
    confidence: hand.score,
  };
}

export function resetSmoothingState(): void {
  smoothedX = 0.5;
  smoothedY = 0.5;
}

export function getPrimaryHand(hands: HandResult[]): HandResult | null {
  if (hands.length === 0) return null;
  // Prefer right hand (which appears as left in mirrored view)
  const right = hands.find((h) => h.handedness === "Right");
  return right ?? hands[0];
}
