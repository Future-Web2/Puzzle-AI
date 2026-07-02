"use client";

import { useState, useCallback } from "react";
import { validateImageFile, processImage } from "@/lib/game/imageProcessor";
import {
  uploadImage,
  isStorageConfigured,
  type UploadResult,
} from "@/lib/storage/cloudStorage";

export interface UploadState {
  isUploading: boolean;
  progress: number; // 0–1
  error: string | null;
  /** Cloud URL if storage is configured, else null */
  cloudUrl: string | null;
  /** Always available: base64 data URL for immediate display */
  dataUrl: string | null;
  /** Cloud file metadata */
  cloudResult: UploadResult | null;
}

const INITIAL: UploadState = {
  isUploading: false,
  progress: 0,
  error: null,
  cloudUrl: null,
  dataUrl: null,
  cloudResult: null,
};

export function useImageUpload() {
  const [state, setState] = useState<UploadState>(INITIAL);

  const upload = useCallback(async (file: File): Promise<string | null> => {
    // Validate
    const err = validateImageFile(file);
    if (err) {
      setState((s) => ({ ...s, error: err }));
      return null;
    }

    setState({ ...INITIAL, isUploading: true, progress: 0.1 });

    try {
      // Process locally (crop + resize) → always gives us a dataUrl
      setState((s) => ({ ...s, progress: 0.3 }));
      const { dataUrl } = await processImage(file, 1024, 1024);
      setState((s) => ({ ...s, progress: 0.5, dataUrl }));

      // Attempt cloud upload if configured
      if (isStorageConfigured()) {
        setState((s) => ({ ...s, progress: 0.6 }));
        try {
          const result = await uploadImage(dataUrl);
          if (result) {
            setState({
              isUploading: false,
              progress: 1,
              error: null,
              cloudUrl: result.url,
              dataUrl,
              cloudResult: result,
            });
            // Return cloud URL as the canonical image reference
            return result.url;
          }
        } catch (cloudErr) {
          // Cloud upload failed — fall through to local-only mode
          console.warn("Cloud upload failed, using local fallback:", cloudErr);
        }
      }

      // Local fallback (no storage configured, or cloud failed)
      setState({
        isUploading: false,
        progress: 1,
        error: null,
        cloudUrl: null,
        dataUrl,
        cloudResult: null,
      });
      return dataUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setState({ ...INITIAL, error: msg });
      return null;
    }
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return { state, upload, reset, isConfigured: isStorageConfigured() };
}
