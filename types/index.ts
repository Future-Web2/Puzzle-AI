// ──────────────────────────────────────────
// GAME TYPES
// ──────────────────────────────────────────

export type GridSize = 2 | 3 | 4 | 5 | 6;

export type GameMode =
  | "classic"
  | "timeAttack"
  | "zen"
  | "challenge"
  | "daily"
  | "random";

export type GameStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "complete"
  | "failed";

export type Difficulty = "easy" | "medium" | "hard" | "expert" | "master";

export interface PuzzlePiece {
  id: number;
  correctIndex: number;
  currentIndex: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isPlaced: boolean;
  isSelected: boolean;
  animating: boolean;
  scale: number;
  rotation: number;
  opacity: number;
}

export interface PuzzleGrid {
  pieces: PuzzlePiece[];
  gridSize: GridSize;
  pieceWidth: number;
  pieceHeight: number;
  offsetX: number;
  offsetY: number;
}

export interface GameState {
  status: GameStatus;
  mode: GameMode;
  gridSize: GridSize;
  pieces: PuzzlePiece[];
  selectedPieceId: number | null;
  moves: number;
  startTime: number | null;
  elapsedTime: number;
  imageUrl: string | null;
  imageBlob: string | null;
  progress: number;
  score: number;
  isPaused: boolean;
}

export interface GameResult {
  id: string;
  mode: GameMode;
  gridSize: GridSize;
  moves: number;
  time: number;
  score: number;
  accuracy: number;
  stars: number;
  completedAt: number;
  imageUrl?: string;
}

// ──────────────────────────────────────────
// HAND TRACKING TYPES
// ──────────────────────────────────────────

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export type Handedness = "Left" | "Right";

export interface HandResult {
  landmarks: Landmark[];
  handedness: Handedness;
  score: number;
}

export interface GestureState {
  isPinching: boolean;
  isPointing: boolean;
  isFist: boolean;
  isOpenHand: boolean;
  cursorX: number;
  cursorY: number;
  pinchStrength: number;
  confidence: number;
}

export interface HandTrackingState {
  isInitialized: boolean;
  isDetecting: boolean;
  hands: HandResult[];
  primaryGesture: GestureState | null;
  fps: number;
  error: string | null;
}

// ──────────────────────────────────────────
// SETTINGS TYPES
// ──────────────────────────────────────────

export type Theme = "dark" | "light" | "system";
export type Language = "en" | "ru" | "uz";
export type CameraFacing = "user" | "environment";
export type CameraResolution = "720p" | "1080p" | "auto";
export type PerformanceMode = "quality" | "balanced" | "performance";

export interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  isMuted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface CameraSettings {
  facing: CameraFacing;
  resolution: CameraResolution;
  mirrored: boolean;
  showFeed: boolean;
}

export interface HandSettings {
  sensitivity: number;
  pinchThreshold: number;
  smoothing: number;
  showLandmarks: boolean;
  showConnections: boolean;
  numHands: 1 | 2;
}

export interface AppSettings {
  theme: Theme;
  language: Language;
  audio: AudioSettings;
  camera: CameraSettings;
  hand: HandSettings;
  performance: PerformanceMode;
  showFPS: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  hapticFeedback: boolean;
  autoStart: boolean;
  defaultGridSize: GridSize;
  defaultMode: GameMode;
}

// ──────────────────────────────────────────
// LEADERBOARD TYPES
// ──────────────────────────────────────────

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar?: string;
  score: number;
  moves: number;
  time: number;
  accuracy: number;
  stars: number;
  gridSize: GridSize;
  mode: GameMode;
  completedAt: number;
  rank?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
  isSecret?: boolean;
}

export interface PlayerProfile {
  id: string;
  username: string;
  avatar?: string;
  totalGames: number;
  totalWins: number;
  bestTime: number;
  bestScore: number;
  achievements: Achievement[];
  stats: PlayerStats;
  joinedAt: number;
  telegramId?: number;
}

export interface PlayerStats {
  totalMoves: number;
  totalTime: number;
  averageTime: number;
  averageMoves: number;
  winRate: number;
  bestStreak: number;
  currentStreak: number;
  byGridSize: Record<GridSize, { games: number; wins: number; bestTime: number }>;
  byMode: Record<GameMode, { games: number; wins: number; bestScore: number }>;
}

// ──────────────────────────────────────────
// CANVAS / RENDERER TYPES
// ──────────────────────────────────────────

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  life: number;
  maxLife: number;
}

export interface HandCursor {
  x: number;
  y: number;
  isPinching: boolean;
  pinchStrength: number;
  isVisible: boolean;
  trailPoints: Array<{ x: number; y: number; alpha: number }>;
}

export interface RenderState {
  puzzleImageBitmap: ImageBitmap | null;
  handCursor: HandCursor | null;
  particles: Particle[];
  hoveredPieceId: number | null;
  completionEffect: boolean;
  completionProgress: number;
}

// ──────────────────────────────────────────
// TELEGRAM TYPES
// ──────────────────────────────────────────

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

export interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  initData: string;
  initDataUnsafe: { user?: TelegramUser };
  colorScheme: "light" | "dark";
  themeParams: Record<string, string>;
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    setText: (text: string) => void;
    onClick: (fn: () => void) => void;
    offClick: (fn: () => void) => void;
  };
  BackButton: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (fn: () => void) => void;
    offClick: (fn: () => void) => void;
  };
  HapticFeedback: {
    impactOccurred: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
    selectionChanged: () => void;
  };
  openTelegramLink: (url: string) => void;
  shareToStory: (mediaUrl: string, params?: object) => void;
  sendData: (data: string) => void;
}
