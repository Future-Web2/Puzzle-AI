"use client";

import { useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Cloud, HardDrive, CheckCircle, AlertCircle, X, Image } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { useImageUpload } from "@/hooks/useImageUpload";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onImageReady: (imageUrl: string) => void;
  onCancel?: () => void;
  className?: string;
}

export function ImageUploader({ onImageReady, onCancel, className }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const { state, upload, reset, isConfigured } = useImageUpload();

  const handleFile = useCallback(
    async (file: File) => {
      const url = await upload(file);
      if (url) onImageReady(url);
    },
    [upload, onImageReady]
  );

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Storage badge */}
      <div className="flex items-center gap-2 text-xs text-white/40">
        {isConfigured ? (
          <>
            <Cloud size={13} className="text-violet-400" />
            <span className="text-violet-400">Cloud storage active</span>
            <span>— images saved to Railway Volume</span>
          </>
        ) : (
          <>
            <HardDrive size={13} />
            <span>Local mode — images stored in browser</span>
          </>
        )}
      </div>

      {/* Drop zone */}
      <AnimatePresence mode="wait">
        {state.isUploading ? (
          <motion.div
            key="progress"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard padding="lg" className="flex flex-col items-center gap-4">
              {/* Preview thumbnail */}
              {state.dataUrl && (
                <motion.div
                  className="h-20 w-20 rounded-xl overflow-hidden border border-white/10"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={state.dataUrl} alt="Preview" className="h-full w-full object-cover" />
                </motion.div>
              )}

              {/* Progress bar */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-white/60">
                    {state.progress < 0.5
                      ? "Processing image..."
                      : state.progress < 0.9
                      ? isConfigured
                        ? "Uploading to cloud..."
                        : "Almost ready..."
                      : "Ready!"}
                  </span>
                  <span className="text-xs text-white/40">
                    {Math.round(state.progress * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500"
                    animate={{ width: `${state.progress * 100}%` }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ) : state.error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard padding="md" className="flex items-center gap-3 border-red-500/20 bg-red-500/5">
              <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-300 flex-1">{state.error}</p>
              <button onClick={reset} className="text-white/40 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              ref={dropRef}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className={cn(
                "relative rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03]",
                "flex flex-col items-center justify-center gap-3 p-8",
                "hover:border-violet-500/40 hover:bg-white/[0.05] transition-all duration-200",
                "cursor-pointer group"
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              <motion.div
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/15 border border-violet-500/20 group-hover:bg-violet-600/25 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <Image size={26} className="text-violet-400" />
              </motion.div>

              <div className="text-center">
                <p className="text-sm font-semibold text-white">
                  Drop an image or click to browse
                </p>
                <p className="mt-1 text-xs text-white/40">
                  JPG, PNG, WebP — max 10 MB
                </p>
              </div>

              {isConfigured && (
                <div className="flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1 text-[11px] text-violet-400">
                  <Cloud size={11} />
                  Will be saved to cloud storage
                </div>
              )}

              {/* Drag overlay hint */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/5 to-blue-600/5" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleInput}
      />

      {/* Success state notification */}
      <AnimatePresence>
        {state.cloudUrl && (
          <motion.div
            className="flex items-center gap-2 text-xs text-emerald-400"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <CheckCircle size={13} />
            <span>Saved to cloud:</span>
            <span className="truncate text-emerald-300/70 font-mono max-w-[180px]">
              {state.cloudUrl}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel button */}
      {onCancel && (
        <Button variant="ghost" size="sm" onClick={onCancel} fullWidth>
          Cancel
        </Button>
      )}
    </div>
  );
}
