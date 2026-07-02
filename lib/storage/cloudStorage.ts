/**
 * Client for the hand-puzzle-storage Railway service.
 * Set NEXT_PUBLIC_STORAGE_URL in your .env.local / Railway env vars.
 */

const STORAGE_URL = (
  process.env.NEXT_PUBLIC_STORAGE_URL ?? ""
).replace(/\/$/, "");

const API_KEY = process.env.NEXT_PUBLIC_STORAGE_API_KEY ?? "";

export interface UploadResult {
  id: string;
  url: string;
  width: number;
  height: number;
  size: number;
  uploadedAt: number;
}

function headers(extra?: Record<string, string>): HeadersInit {
  const h: Record<string, string> = {
    ...(API_KEY ? { "x-api-key": API_KEY } : {}),
    ...extra,
  };
  return h;
}

/**
 * Upload a data-URL or Blob to the storage service.
 * Returns the public URL and metadata.
 * Falls back to base64 in-memory if STORAGE_URL is not configured.
 */
export async function uploadImage(source: string | Blob): Promise<UploadResult | null> {
  if (!STORAGE_URL) return null;

  let blob: Blob;
  if (typeof source === "string") {
    // data URL → Blob
    blob = dataUrlToBlob(source);
  } else {
    blob = source;
  }

  const form = new FormData();
  form.append("image", blob, "puzzle.jpg");

  const res = await fetch(`${STORAGE_URL}/upload`, {
    method: "POST",
    headers: headers(),
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(`Upload failed: ${err.error ?? res.statusText}`);
  }

  return res.json() as Promise<UploadResult>;
}

/**
 * Delete a file by its ID (requires API key if server is configured with one).
 */
export async function deleteImage(id: string): Promise<boolean> {
  if (!STORAGE_URL) return false;
  const res = await fetch(`${STORAGE_URL}/files/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  return res.ok;
}

/**
 * Get metadata for a stored file.
 */
export async function getImageMeta(id: string): Promise<UploadResult | null> {
  if (!STORAGE_URL) return null;
  const res = await fetch(`${STORAGE_URL}/files/${id}/meta`, {
    headers: headers(),
  });
  if (!res.ok) return null;
  return res.json() as Promise<UploadResult>;
}

/**
 * Check if the storage service is available.
 */
export async function checkStorageHealth(): Promise<boolean> {
  if (!STORAGE_URL) return false;
  try {
    const res = await fetch(`${STORAGE_URL}/health`, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** True when STORAGE_URL env var is configured */
export function isStorageConfigured(): boolean {
  return !!STORAGE_URL;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
