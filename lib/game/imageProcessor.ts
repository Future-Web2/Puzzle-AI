const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export interface ProcessedImage {
  bitmap: ImageBitmap;
  dataUrl: string;
  width: number;
  height: number;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Unsupported format. Use JPG, PNG, or WebP.";
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return "File too large. Maximum size is 10 MB.";
  }
  // Sanitize filename
  const safeName = file.name.replace(/[^a-z0-9._-]/gi, "_");
  if (safeName.length > 255) return "Filename too long.";
  return null;
}

export async function processImage(
  file: File,
  targetWidth = 1024,
  targetHeight = 1024
): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d")!;

          // Center-crop to square
          const size = Math.min(img.width, img.height);
          const sx = (img.width - size) / 2;
          const sy = (img.height - size) / 2;

          canvas.width = targetWidth;
          canvas.height = targetHeight;

          ctx.drawImage(img, sx, sy, size, size, 0, 0, targetWidth, targetHeight);

          const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.92);
          const bitmap = await createImageBitmap(canvas);

          resolve({
            bitmap,
            dataUrl: croppedDataUrl,
            width: targetWidth,
            height: targetHeight,
          });
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = dataUrl;
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export async function loadDefaultImage(url: string): Promise<ProcessedImage> {
  const res = await fetch(url);
  const blob = await res.blob();
  const file = new File([blob], "default.jpg", { type: "image/jpeg" });
  return processImage(file);
}

export async function urlToImageBitmap(dataUrl: string): Promise<ImageBitmap> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return createImageBitmap(blob);
}

export function generateDefaultImages(): string[] {
  // Generate placeholder gradient images via canvas
  const colors: [string, string][] = [
    ["#7c3aed", "#3b82f6"],
    ["#ec4899", "#f59e0b"],
    ["#10b981", "#06b6d4"],
    ["#ef4444", "#f97316"],
    ["#8b5cf6", "#06b6d4"],
  ];

  return colors.map(([from, to], i) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, from);
    gradient.addColorStop(1, to);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    // Add pattern
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "white";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillRect(c * 64, r * 64, 64, 64);
        }
      }
    }
    ctx.globalAlpha = 1;

    // Label
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "bold 48px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Puzzle ${i + 1}`, 256, 256);

    return canvas.toDataURL("image/jpeg", 0.85);
  });
}
