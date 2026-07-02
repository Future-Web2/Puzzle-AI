"use client";

import { useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useGestureStore } from "@/store/gestureStore";
import { getHandLandmarker, parseHandResults, LANDMARK, landmarkDistance } from "@/lib/ai/handLandmarker";
import { SoundEngine } from "@/lib/audio/soundEngine";
import type { GestureType } from "@/store/gestureStore";

const PINCH_THRESHOLD = 0.07;
const PINCH_CLICK_THRESHOLD = 0.045;
const SMOOTHING = 0.55;
const SCROLL_SENSITIVITY = 6;
const SWIPE_THRESHOLD = 0.25;
const CLICK_COOLDOWN = 600; // ms between clicks

let smoothedX = 0;
let smoothedY = 0;
let lastClickTime = 0;
let scrollActive = false;
let lastScrollY = 0;
let swipeStartX = 0;
let swipeStartY = 0;
let swipeActive = false;
let lastHoveredEl: Element | null = null;
let rafId: number | null = null;

function isClickable(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (["a", "button", "input", "select", "textarea", "label"].includes(tag)) return true;
  const role = el.getAttribute("role");
  if (role && ["button", "link", "tab", "menuitem", "checkbox", "radio"].includes(role)) return true;
  try {
    const style = window.getComputedStyle(el);
    if (style.cursor === "pointer") return true;
  } catch { /* ignore */ }
  return false;
}

function findClickable(el: Element | null): Element | null {
  let target: Element | null = el;
  let depth = 0;
  while (target && depth < 6) {
    if (isClickable(target)) return target;
    target = target.parentElement;
    depth++;
  }
  return null;
}

function simulateClick(x: number, y: number): boolean {
  const now = Date.now();
  if (now - lastClickTime < CLICK_COOLDOWN) return false;

  const el = document.elementFromPoint(x, y);
  const clickable = findClickable(el);
  if (!clickable) return false;

  lastClickTime = now;
  try {
    (clickable as HTMLElement).click();
    (clickable as HTMLElement).focus?.();
  } catch { /* ignore */ }
  return true;
}

function updateHover(
  x: number,
  y: number,
  setHovered: (el: Element | null, clickable: boolean) => void
): void {
  const el = document.elementFromPoint(x, y);
  const clickable = findClickable(el);

  if (clickable !== lastHoveredEl) {
    if (lastHoveredEl) {
      lastHoveredEl.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    }
    if (clickable) {
      clickable.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    }
    lastHoveredEl = clickable;
  }

  if (clickable) {
    clickable.dispatchEvent(
      new MouseEvent("mousemove", { bubbles: true, clientX: x, clientY: y })
    );
  }

  setHovered(clickable, !!clickable);
}

export function GlobalHandController() {
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const gestureStateRef = useRef({ wasPointing: false, wasPinching: false, wasOpen: false });

  const {
    isActive,
    isGamePage,
    setGamePage,
    setCursor,
    setPinching,
    setGestureType,
    setVisible,
    setCameraReady,
    setPermission,
    setHovered,
    setFps,
    addTrailPoint,
    setConfidence,
  } = useGestureStore();

  // Detect game page
  useEffect(() => {
    setGamePage(pathname === "/game");
  }, [pathname, setGamePage]);

  // Start/stop camera when isActive changes
  useEffect(() => {
    if (!isActive || isGamePage) {
      stopAll();
      return;
    }
    startTracking();
    return () => stopAll();
  }, [isActive, isGamePage]); // eslint-disable-line react-hooks/exhaustive-deps

  const stopAll = useCallback(() => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
    setVisible(false);
    setHovered(null, false);
    lastHoveredEl = null;
    scrollActive = false;
  }, [setCameraReady, setVisible, setHovered]);

  const startTracking = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 360, frameRate: 60 },
        audio: false,
      });
      setPermission(true);
      streamRef.current = stream;

      if (!videoRef.current) {
        videoRef.current = document.createElement("video");
        videoRef.current.playsInline = true;
        videoRef.current.muted = true;
        videoRef.current.autoplay = true;
      }

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      const landmarker = await getHandLandmarker(1);
      setCameraReady(true);

      let frameCount = 0;
      let lastFpsTime = Date.now();

      const loop = () => {
        rafId = requestAnimationFrame(loop);
        if (!videoRef.current || videoRef.current.readyState < 2) return;

        let result;
        try {
          result = landmarker.detectForVideo(videoRef.current, Date.now());
        } catch { return; }

        // FPS
        frameCount++;
        const now2 = Date.now();
        if (now2 - lastFpsTime >= 1000) {
          setFps(frameCount);
          frameCount = 0;
          lastFpsTime = now2;
        }

        const hands = parseHandResults(result);
        if (hands.length === 0) {
          setVisible(false);
          scrollActive = false;
          return;
        }

        const hand = hands[0];
        const lms = hand.landmarks;
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Smoothed index tip position (mirrored)
        const rawX = (1 - lms[LANDMARK.INDEX_TIP].x) * w;
        const rawY = lms[LANDMARK.INDEX_TIP].y * h;
        smoothedX += SMOOTHING * (rawX - smoothedX);
        smoothedY += SMOOTHING * (rawY - smoothedY);

        setCursor(smoothedX, smoothedY);
        addTrailPoint(smoothedX, smoothedY);
        setVisible(true);
        setConfidence(hand.score);

        // ── Gesture classification ──
        const thumbTip = lms[LANDMARK.THUMB_TIP];
        const indexTip = lms[LANDMARK.INDEX_TIP];
        const middleTip = lms[LANDMARK.MIDDLE_TIP];
        const ringTip = lms[LANDMARK.RING_TIP];
        const pinkyTip = lms[LANDMARK.PINKY_TIP];
        const wrist = lms[LANDMARK.WRIST];
        const indexMCP = lms[LANDMARK.INDEX_MCP];
        const middleMCP = lms[LANDMARK.MIDDLE_MCP];
        const ringMCP = lms[LANDMARK.RING_MCP];
        const pinkyMCP = lms[LANDMARK.PINKY_MCP];

        const pinchDist = landmarkDistance(thumbTip, indexTip);
        const isPinching = pinchDist < PINCH_THRESHOLD;
        const pinchStrength = Math.max(0, 1 - pinchDist / PINCH_THRESHOLD);

        const handH = landmarkDistance(wrist, indexMCP);
        const idxExtended = indexTip.y < indexMCP.y - handH * 0.25;
        const midExtended = middleTip.y < middleMCP.y - handH * 0.15;
        const rngExtended = ringTip.y < ringMCP.y - handH * 0.15;
        const pnkExtended = pinkyTip.y < pinkyMCP.y - handH * 0.15;
        const extCount = [idxExtended, midExtended, rngExtended, pnkExtended].filter(Boolean).length;

        let gesture: GestureType = "idle";
        if (isPinching && pinchDist < PINCH_CLICK_THRESHOLD) {
          gesture = "pinch";
        } else if (extCount === 0) {
          gesture = "fist";
        } else if (extCount >= 3) {
          gesture = "open";
        } else if (idxExtended && !midExtended) {
          gesture = "point";
        }

        setGestureType(gesture);
        setPinching(gesture === "pinch", pinchStrength);

        // ── Hover ──
        updateHover(smoothedX, smoothedY, setHovered);

        // ── Click on pinch ──
        const { wasPinching } = gestureStateRef.current;
        if (gesture === "pinch" && !wasPinching) {
          const clicked = simulateClick(smoothedX, smoothedY);
          if (clicked) {
            try { SoundEngine.click(); } catch { /* silent */ }
          }
        }

        // ── Scroll with open hand ──
        if (gesture === "open") {
          const palmY = wrist.y * h;
          if (scrollActive) {
            const delta = (palmY - lastScrollY) * SCROLL_SENSITIVITY;
            window.scrollBy({ top: delta, behavior: "auto" });
          }
          scrollActive = true;
          lastScrollY = palmY;
        } else {
          scrollActive = false;
        }

        // ── Swipe navigation ──
        if (gesture === "fist") {
          if (!swipeActive) {
            swipeStartX = lms[LANDMARK.WRIST].x;
            swipeStartY = lms[LANDMARK.WRIST].y;
            swipeActive = true;
          }
        } else {
          if (swipeActive) {
            const dx = lms[LANDMARK.WRIST].x - swipeStartX;
            const dy = lms[LANDMARK.WRIST].y - swipeStartY;
            if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) window.history.forward();
              else window.history.back();
            }
          }
          swipeActive = false;
        }

        gestureStateRef.current = {
          wasPointing: gesture === "point",
          wasPinching: gesture === "pinch",
          wasOpen: gesture === "open",
        };
      };

      loop();
    } catch (err) {
      const e = err as DOMException;
      if (e.name === "NotAllowedError") setPermission(false);
      setCameraReady(false);
    }
  }, [setCursor, setPinching, setGestureType, setVisible, setCameraReady, setPermission, setHovered, setFps, addTrailPoint, setConfidence]);

  // Hide system cursor when hand tracking is active
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "gesture-cursor-style";
    if (isActive && !isGamePage) {
      style.textContent = `
        html, body, * {
          cursor: none !important;
        }
      `;
    } else {
      style.textContent = "";
    }
    const existing = document.getElementById("gesture-cursor-style");
    if (existing) existing.replaceWith(style);
    else document.head.appendChild(style);
    return () => {
      document.getElementById("gesture-cursor-style")?.remove();
    };
  }, [isActive, isGamePage]);

  return null;
}
