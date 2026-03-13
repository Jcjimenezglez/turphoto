"use client";

import { useState, useEffect } from "react";
import { Loader2, Download, Square, Share } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { cn } from "@/lib/utils";

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
  analysis?: {
    viewAngle?: string;
    shotType?: string;
    photoType?: string;
  } | null;
};

const BASE_PROGRESS_DURATION_MS = 120_000;
const EXTRA_IMAGE_PROGRESS_DURATION_MS = 150_000;
const LOADING_BENEFITS = [
  "4K resolution for Turo-quality listings",
  "Meets Turo photo guidelines automatically",
  "More bookings with professional car photos",
  "Location and lighting chosen for your car",
  "Lighting optimized for each shot",
  "Professional backgrounds that match your vehicle",
  "Consistent style across all photos",
  "Turo-ready export in one click",
  "Preserving logos, badges, and custom details",
  "Optimizing reflections and material appearance",
];

function estimateProgressDurationMs(totalProcessing: number) {
  return BASE_PROGRESS_DURATION_MS + Math.max(0, totalProcessing - 1) * EXTRA_IMAGE_PROGRESS_DURATION_MS;
}

function formatPhotoLabel(photo: UploadedPhoto, index: number) {
  const raw =
    photo.analysis?.shotType && photo.analysis.shotType !== "unknown"
      ? photo.analysis.shotType
      : photo.analysis?.viewAngle && photo.analysis.viewAngle !== "unknown"
        ? photo.analysis.viewAngle
        : photo.analysis?.photoType && photo.analysis.photoType !== "unknown"
          ? photo.analysis.photoType
          : null;

  if (!raw) return `Photo ${index + 1}`;
  return raw
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function ResultsSection({
  photos,
  processingIndices,
  processing,
  processingStartTime,
  onStop,
  onDownload,
  downloading,
  locationLabel,
  lightingLabel,
  hideDownloadButton,
  onShare,
}: {
  photos: UploadedPhoto[];
  processingIndices: number[];
  processing: boolean;
  processingStartTime: number | null;
  onStop: () => void;
  onDownload: () => void;
  downloading: boolean;
  locationLabel: string;
  lightingLabel: string;
  hideDownloadButton?: boolean;
  onShare?: () => void;
}) {
  const [viewMode, setViewMode] = useState<"comparison" | "original" | "enhanced">("comparison");
  const [timeProgress, setTimeProgress] = useState(0);
  const [benefitIndex, setBenefitIndex] = useState(0);

  const enhancedPhotos = photos
    .map((p, i) => ({ ...p, index: i }))
    .filter((p) => p.enhanced);

  const totalProcessing = processingIndices.length;
  const doneCount =
    totalProcessing > 0 ? processingIndices.filter((i) => photos[i]?.enhanced).length : 0;
  const isLoading = processing && totalProcessing > 0;
  const progressDurationMs = estimateProgressDurationMs(totalProcessing || 1);

  useEffect(() => {
    if (!isLoading || processingStartTime == null) return;
    const tick = () => {
      const elapsed = Date.now() - processingStartTime;
      const pct = Math.min(100, Math.round((elapsed / progressDurationMs) * 100));
      setTimeProgress(pct);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [isLoading, processingStartTime, progressDurationMs]);

  useEffect(() => {
    if (!isLoading) return;
    const id = setInterval(() => {
      setBenefitIndex((i) => (i + 1) % LOADING_BENEFITS.length);
    }, 5500);
    return () => clearInterval(id);
  }, [isLoading]);

  const progressPercent = isLoading ? timeProgress : 100;
  const showDelayedMessage = isLoading && progressPercent >= 100;
  const hasPartialResults = enhancedPhotos.length > 0;
  const showLoadingOnly = isLoading && !hasPartialResults;

  // Section only shows when processing or has results
  if (!isLoading && enhancedPhotos.length === 0) return null;

  return (
    <section className="flex flex-col gap-4 flex-1 min-h-0">
      {showLoadingOnly ? (
        <div className="flex flex-col items-center gap-6 py-8 rounded-[12px] bg-muted/30 border border-border">
          <div className="relative">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/30" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                className="text-primary transition-all duration-500"
                strokeDasharray={`${progressPercent * 2.64} 264`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold tabular-nums">{progressPercent}%</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-center px-4 max-w-xs">
            {LOADING_BENEFITS[benefitIndex]}
          </p>
          {showDelayedMessage ? (
            <p className="text-xs text-muted-foreground text-center px-4 max-w-xs">
              This is taking longer than usual. Your remaining photos are still processing.
            </p>
          ) : null}
          {totalProcessing > 1 && (
            <p className="text-xs text-muted-foreground">{doneCount} of {totalProcessing} images</p>
          )}
          <button
            type="button"
            onClick={onStop}
            className="flex items-center gap-2 rounded-[12px] border border-border bg-muted/50 px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
            aria-label="Stop"
          >
            <Square className="h-3.5 w-3.5 fill-current text-muted-foreground" />
            Stop
          </button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-between gap-4 rounded-[12px] border border-border bg-muted/30 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Processing remaining photos
                </p>
                <p className="text-xs text-muted-foreground">
                  {doneCount} of {totalProcessing} images complete
                </p>
                {showDelayedMessage ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    This is taking longer than usual. Your remaining photos are still processing.
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-semibold tabular-nums">{progressPercent}%</span>
                <button
                  type="button"
                  onClick={onStop}
                  className="flex items-center gap-2 rounded-[12px] border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
                  aria-label="Stop"
                >
                  <Square className="h-3.5 w-3.5 fill-current text-muted-foreground" />
                  Stop
                </button>
              </div>
            </div>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-foreground/70 uppercase tracking-wide">
              Scene details
            </p>
            <p className="text-sm text-foreground">
              <span className="font-semibold">Location:</span> <span className="font-normal text-foreground/90">{locationLabel}</span>
            </p>
            <p className="text-sm text-foreground">
              <span className="font-semibold">Light:</span> <span className="font-normal text-foreground/90">{lightingLabel}</span>
            </p>
          </div>

          <div className="flex gap-2 mt-4">
            {(["comparison", "original", "enhanced"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  viewMode === mode
                    ? "bg-foreground text-background"
                    : "bg-muted/50 text-foreground hover:bg-muted"
                )}
              >
                {mode === "comparison" ? "Compare" : mode === "original" ? "Original" : "Improved"}
              </button>
            ))}
          </div>

          {enhancedPhotos.length === 1 ? (
            <div className="flex flex-1 flex-col gap-3 min-h-0">
              <ResultPhotoView
                photo={{
                  url: enhancedPhotos[0]!.url,
                  enhanced: enhancedPhotos[0]!.enhanced!,
                  index: enhancedPhotos[0]!.index,
                }}
                viewMode={viewMode}
                isLoading={isLoading}
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col gap-4 min-h-0 overflow-y-auto">
              <div className="flex flex-col gap-5">
                {enhancedPhotos.map((p) => (
                  <div key={p.index} className="space-y-2">
                    <p className="text-xs text-foreground text-center">
                      {formatPhotoLabel(p, p.index)}
                    </p>
                    <ResultPhotoView
                      photo={{ url: p.url, enhanced: p.enhanced!, index: p.index, analysis: p.analysis }}
                      viewMode={viewMode}
                      isLoading={isLoading}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hideDownloadButton && (
            <div className="flex-shrink-0 pt-4 space-y-3">
              <button
                type="button"
                onClick={onDownload}
                disabled={downloading || enhancedPhotos.length === 0}
                className={cn(
                  "w-full inline-flex items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold min-h-[56px] touch-manipulation",
                  "bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {downloading ? "Preparing…" : (
                  <>
                    <Download className="h-5 w-5" />
                    Download
                  </>
                )}
              </button>
              {onShare && (
                <button
                  type="button"
                  onClick={onShare}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] border border-border px-4 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors touch-manipulation"
                >
                  <Share className="h-4 w-4 text-foreground" />
                  Share
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function ResultPhotoView({
  photo,
  viewMode,
  isLoading,
}: {
  photo: { url: string; enhanced: string; index: number; analysis?: UploadedPhoto["analysis"] };
  viewMode: "comparison" | "original" | "enhanced";
  isLoading?: boolean;
}) {
  const [enhancedLoaded, setEnhancedLoaded] = useState(false);
  const isOriginal = viewMode === "original";

  return (
    <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden border border-border bg-muted/30">
      {viewMode === "comparison" ? (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 bg-muted/50 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              {isLoading && (
                <p className="text-sm text-muted-foreground">Finishing the last details</p>
              )}
            </div>
          )}
          <img src={photo.enhanced} alt="" className="sr-only" onLoad={() => setEnhancedLoaded(true)} />
          {enhancedLoaded && (
            <BeforeAfterSlider
              beforeSrc={photo.url}
              afterSrc={photo.enhanced}
              beforeLabel="Original"
              afterLabel="Improved"
              className="!max-w-none !mx-0 border-0 shadow-none"
            />
          )}
        </>
      ) : isOriginal ? (
        <img src={photo.url} alt="Original" className="w-full h-full object-cover" />
      ) : (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 bg-muted/50 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              {isLoading && (
                <p className="text-sm text-muted-foreground">Finishing the last details</p>
              )}
            </div>
          )}
          <img
            src={photo.enhanced}
            alt="Improved"
            className={cn("w-full h-full object-cover", !enhancedLoaded && "opacity-0 absolute")}
            onLoad={() => setEnhancedLoaded(true)}
          />
        </>
      )}
    </div>
  );
}
