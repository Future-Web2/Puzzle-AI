"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { CameraFacing, CameraResolution } from "@/types";

interface CameraConstraints {
  facing: CameraFacing;
  resolution: CameraResolution;
}

const RESOLUTIONS: Record<CameraResolution, { width: number; height: number }> = {
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
  "auto": { width: 1280, height: 720 },
};

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  streamRef: React.RefObject<MediaStream | null>;
  isReady: boolean;
  error: string | null;
  width: number;
  height: number;
  startCamera: (constraints?: Partial<CameraConstraints>) => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
}

export function useCamera(
  initialConstraints: CameraConstraints = { facing: "user", resolution: "720p" }
): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const constraintsRef = useRef(initialConstraints);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 1280, height: 720 });

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setIsReady(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async (override?: Partial<CameraConstraints>) => {
    setError(null);
    setIsReady(false);
    if (streamRef.current) stopCamera();

    const cfg = { ...constraintsRef.current, ...override };
    constraintsRef.current = cfg;
    const res = RESOLUTIONS[cfg.resolution];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: cfg.facing,
          width: { ideal: res.width },
          height: { ideal: res.height },
          frameRate: { ideal: 60, min: 24 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        const track = stream.getVideoTracks()[0];
        const settings = track.getSettings();
        setDimensions({
          width: settings.width ?? res.width,
          height: settings.height ?? res.height,
        });
        setIsReady(true);
      }
    } catch (err) {
      const e = err as DOMException;
      if (e.name === "NotAllowedError") {
        setError("error.camera.denied");
      } else if (e.name === "NotFoundError") {
        setError("error.camera.notFound");
      } else {
        setError("error.camera.generic");
      }
    }
  }, [stopCamera]);

  const switchCamera = useCallback(async () => {
    const newFacing = constraintsRef.current.facing === "user" ? "environment" : "user";
    await startCamera({ facing: newFacing });
  }, [startCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return {
    videoRef,
    streamRef,
    isReady,
    error,
    width: dimensions.width,
    height: dimensions.height,
    startCamera,
    stopCamera,
    switchCamera,
  };
}
