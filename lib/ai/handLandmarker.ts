import type { HandResult, Landmark } from "@/types";

const MEDIAPIPE_WASM =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// Finger landmark indices
export const LANDMARK = {
  WRIST: 0,
  THUMB_CMC: 1, THUMB_MCP: 2, THUMB_IP: 3, THUMB_TIP: 4,
  INDEX_MCP: 5, INDEX_PIP: 6, INDEX_DIP: 7, INDEX_TIP: 8,
  MIDDLE_MCP: 9, MIDDLE_PIP: 10, MIDDLE_DIP: 11, MIDDLE_TIP: 12,
  RING_MCP: 13, RING_PIP: 14, RING_DIP: 15, RING_TIP: 16,
  PINKY_MCP: 17, PINKY_PIP: 18, PINKY_DIP: 19, PINKY_TIP: 20,
} as const;

// Hand bone connections for drawing
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

type HandLandmarkerLib = {
  HandLandmarker: typeof import("@mediapipe/tasks-vision").HandLandmarker;
  FilesetResolver: typeof import("@mediapipe/tasks-vision").FilesetResolver;
};

let landmarkerInstance: import("@mediapipe/tasks-vision").HandLandmarker | null = null;
let initPromise: Promise<import("@mediapipe/tasks-vision").HandLandmarker> | null = null;

export async function getHandLandmarker(
  numHands: 1 | 2 = 1
): Promise<import("@mediapipe/tasks-vision").HandLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const { HandLandmarker, FilesetResolver } = (await import(
      "@mediapipe/tasks-vision"
    )) as HandLandmarkerLib;

    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);

    landmarkerInstance = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numHands,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    return landmarkerInstance;
  })();

  return initPromise;
}

export function parseHandResults(
  result: import("@mediapipe/tasks-vision").HandLandmarkerResult
): HandResult[] {
  return result.landmarks.map((landmarks, i) => ({
    landmarks: landmarks.map((lm) => ({
      x: lm.x,
      y: lm.y,
      z: lm.z ?? 0,
    })),
    handedness: (result.handedness[i]?.[0]?.displayName ?? "Right") as "Left" | "Right",
    score: result.handedness[i]?.[0]?.score ?? 1,
  }));
}

export function landmarkDistance(a: Landmark, b: Landmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function landmarkToCanvas(
  landmark: Landmark,
  canvasWidth: number,
  canvasHeight: number,
  mirrored = true
): { x: number; y: number } {
  return {
    x: mirrored ? (1 - landmark.x) * canvasWidth : landmark.x * canvasWidth,
    y: landmark.y * canvasHeight,
  };
}

export function destroyHandLandmarker(): void {
  if (landmarkerInstance) {
    landmarkerInstance.close();
    landmarkerInstance = null;
    initPromise = null;
  }
}
