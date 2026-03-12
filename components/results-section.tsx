"use client";

import { useState, useEffect } from "react";
import { Loader2, Download, Square } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { cn } from "@/lib/utils";

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
};

const PROGRESS_DURATION_MS = 200_000;
const LOADING_BENEFITS = [
  "4K resolution for Turo-quality listings",
  "Meets Turo photo guidelines automatically",
  "More bookings with professional car photos",
  "Miami locations chosen for your car",
  "Lighting optimized for each shot",
];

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

  useEffect(() => {
    if (!isLoading || processingStartTime == null) {
      setTimeProgress(100);
      return;
    }
    const tick = () => {
      const elapsed = Date.now() - processingStartTime;
      const pct = Math.min(100, Math.round((elapsed / PROGRESS_DURATION_MS) * 100));
      setTimeProgress(pct);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [isLoading, processingStartTime]);

  useEffect(() => {
    if (!isLoading) return;
    const id = setInterval(() => {
      setBenefitIndex((i) => (i + 1) % LOADING_BENEFITS.length);
    }, 3000);
    return () => clearInterval(id);
  }, [isLoading]);

  const progressPercent = isLoading ? timeProgress : 100;

  // Section only shows when processing or has results
  if (!isLoading && enhancedPhotos.length === 0) return null;

  return (
    <section className="flex flex-col gap-4 flex-1 min-h-0">
      <h2 className="text-base font-semibold text-foreground shrink-0">
        {isLoading ? "Improving your photos…" : "Results"}
      </h2>

      {isLoading ? (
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
          {totalProcessing > 1 && (
            <p className="text-xs text-muted-foreground">{doneCount} of {totalProcessing} images</p>
          )}
          <button
            type="button"
            onClick={onStop}
            className="flex items-center gap-2 rounded-[12px] border border-border bg-muted/50 px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
            aria-label="Stop"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            {(["comparison", "original", "enhanced"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  viewMode === mode
                    ? "bg-foreground text-background"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                )}
              >
                {mode === "comparison" ? "Compare" : mode === "original" ? "Original" : "Improved"}
              </button>
            ))}
          </div>

          {enhancedPhotos.length === 1 ? (
            <div className="space-y-3">
              <ResultPhotoView
                photo={{
                  url: enhancedPhotos[0]!.url,
                  enhanced: enhancedPhotos[0]!.enhanced!,
                  index: enhancedPhotos[0]!.index,
                }}
                viewMode={viewMode}
              />
              <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground font-medium">Location:</strong> {locationLabel}
                </p>
                <p>
                  <strong className="text-foreground font-medium">Light:</strong> {lightingLabel}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className="flex overflow-x-auto snap-x snap-mandatory gap-4 scrollbar-hide -mx-3 sm:mx-0 px-3 sm:px-0"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {enhancedPhotos.map((p) => (
                  <div key={p.index} className="flex-shrink-0 w-[min(100%,280px)] snap-center">
                    <ResultPhotoView
                      photo={{ url: p.url, enhanced: p.enhanced!, index: p.index }}
                      viewMode={viewMode}
                    />
                    <p className="text-xs text-muted-foreground text-center mt-2">Photo {p.index + 1}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground font-medium">Location:</strong> {locationLabel}
                </p>
                <p>
                  <strong className="text-foreground font-medium">Light:</strong> {lightingLabel}
                </p>
              </div>
            </div>
          )}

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
        </div>
      )}
    </section>
  );
}

function ResultPhotoView({
  photo,
  viewMode,
}: {
  photo: { url: string; enhanced: string; index: number };
  viewMode: "comparison" | "original" | "enhanced";
}) {
  const [enhancedLoaded, setEnhancedLoaded] = useState(false);
  const isOriginal = viewMode === "original";

  return (
    <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden border border-border bg-muted/30">
      {viewMode === "comparison" ? (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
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
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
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
