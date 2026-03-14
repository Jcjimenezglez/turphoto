"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Loader2, Download, Square, Share, Pencil, ChevronLeft, ChevronRight, X } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { Button } from "@/components/ui/button";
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
  title,
  onEditTitle,
  onClose,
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
  title?: string | null;
  onEditTitle?: () => void;
  onClose?: () => void;
}) {
  const [viewMode, setViewMode] = useState<"comparison" | "original" | "enhanced">("comparison");
  const [timeProgress, setTimeProgress] = useState(0);
  const [benefitIndex, setBenefitIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const enhancedPhotos = photos
    .map((p, i) => ({ ...p, index: i }))
    .filter((p) => p.enhanced);

  const updateCarouselIndex = useCallback(() => {
    const el = carouselRef.current;
    if (!el || enhancedPhotos.length <= 1) return;
    const slideWidth = el.offsetWidth;
    const idx = Math.round(el.scrollLeft / slideWidth);
    setCarouselIndex(Math.min(idx, enhancedPhotos.length - 1));
  }, [enhancedPhotos.length]);

  const scrollCarouselTo = useCallback((index: number) => {
    const el = carouselRef.current;
    if (!el || enhancedPhotos.length <= 1) return;
    const slideWidth = el.offsetWidth;
    const target = Math.max(0, Math.min(index, enhancedPhotos.length - 1));
    el.scrollTo({ left: target * slideWidth, behavior: "smooth" });
    setCarouselIndex(target);
  }, [enhancedPhotos.length]);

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

  useEffect(() => {
    setCarouselIndex((i) => Math.min(i, Math.max(0, enhancedPhotos.length - 1)));
  }, [enhancedPhotos.length]);

  const progressPercent = isLoading ? timeProgress : 100;
  const showDelayedMessage = isLoading && progressPercent >= 100;
  const hasPartialResults = enhancedPhotos.length > 0;
  const showLoadingOnly = isLoading && !hasPartialResults;

  // Section only shows when processing or has results
  if (!isLoading && enhancedPhotos.length === 0) return null;

  return (
    <section className="flex flex-col gap-4 flex-1 min-h-0">
      {showLoadingOnly ? (
        <div className="flex flex-1 min-h-0 flex flex-col items-center justify-center gap-6 rounded-none bg-muted/30 border border-border">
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
        <div className="flex flex-1 flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left: Images */}
          <div className="relative flex flex-1 min-h-0 min-w-0 flex flex-col md:p-2 md:bg-muted md:rounded-[12px] overflow-hidden">
            {/* Desktop: Close button top-left (hidden when loading - Close is in panel) */}
            {onClose && !isLoading && (
              <button
                type="button"
                onClick={onClose}
                className="hidden md:flex absolute left-4 top-4 z-20 items-center justify-center rounded-[12px] bg-white h-10 w-10 text-foreground shadow-md hover:bg-white/90 transition-colors"
                aria-label="Back"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {/* Mobile only: progress bar above images */}
            {isLoading ? (
              <div className="flex md:hidden items-center justify-between gap-4 rounded-none border border-border bg-muted/30 px-4 py-3 shrink-0">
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
            {enhancedPhotos.length === 1 ? (
              <div className="flex flex-1 flex-col gap-3 min-h-0 overflow-hidden md:flex md:items-center md:justify-center">
                <div className="md:w-full md:max-h-full md:flex md:items-center md:justify-center">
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
              </div>
            ) : (
              <>
                {/* Mobile: vertical scroll (original layout) */}
                <div className="flex flex-1 flex-col gap-4 min-h-0 overflow-y-auto md:hidden">
                  <div className="flex flex-col gap-5">
                    {enhancedPhotos.map((p) => (
                      <div key={p.index}>
                        <ResultPhotoView
                          photo={{ url: p.url, enhanced: p.enhanced!, index: p.index, analysis: p.analysis }}
                          viewMode={viewMode}
                          isLoading={isLoading}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                {/* Desktop: carousel with left/right buttons */}
                <div className="relative hidden md:flex flex-1 flex-col min-h-0 md:items-center md:justify-center">
                  {carouselIndex > 0 && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); scrollCarouselTo(carouselIndex - 1); }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors flex"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                  )}
                  {carouselIndex < enhancedPhotos.length - 1 && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); scrollCarouselTo(carouselIndex + 1); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors flex"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  )}
                  <div
                    ref={carouselRef}
                    onScroll={updateCarouselIndex}
                    className="flex overflow-x-auto snap-x snap-mandatory gap-0 scrollbar-hide w-full min-w-full flex-1 min-h-0"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {enhancedPhotos.map((p) => (
                      <div
                        key={p.index}
                        className={cn(
                        "relative flex-shrink-0 snap-center overflow-hidden",
                        "h-full min-w-full w-full aspect-[4/3]"
                      )}
                    >
                        <div className="w-full h-full">
                          <ResultPhotoView
                            photo={{ url: p.url, enhanced: p.enhanced!, index: p.index, analysis: p.analysis }}
                            viewMode={viewMode}
                            isLoading={isLoading}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-1.5 pt-2 flex-shrink-0 pb-2" aria-label="Photo navigation">
                    {enhancedPhotos.map((_, dot) => (
                      <span
                        key={dot}
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          dot === carouselIndex ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/60"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right: Controls (desktop only) */}
          <div className="hidden md:flex md:w-[340px] md:shrink-0 md:flex-col md:border-l md:border-border md:bg-background md:overflow-hidden">
              <div className="flex flex-1 flex-col min-h-0 overflow-y-auto">
                <div className="px-4 py-4 border-b border-border flex items-center justify-between gap-2 min-w-0">
                  <p className="truncate text-sm font-medium text-foreground flex-1">{title ?? "Untitled"}</p>
                  {onEditTitle && (
                    <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" aria-label="Edit title" onClick={onEditTitle}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
                {/* Desktop: progress bar in panel when generating */}
                {isLoading && (
                  <div className="mx-4 mt-2 mb-2 rounded-none border border-border bg-muted/30 px-4 py-3 shrink-0">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        {onClose && (
                          <button
                            type="button"
                            onClick={onClose}
                            className="flex items-center justify-center rounded-[12px] bg-white h-10 w-10 text-foreground shadow-sm border border-border hover:bg-white/90 transition-colors shrink-0"
                            aria-label="Back"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">
                            Processing remaining photos
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {doneCount} of {totalProcessing} images complete
                          </p>
                          {showDelayedMessage && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Taking longer than usual…
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3">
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
                  </div>
                )}
                <div className="px-4 py-4 border-b border-border">
                  <p className="text-xs font-medium text-foreground/70 uppercase tracking-wide">
                    Scene details
                  </p>
                  <p className="text-sm text-foreground mt-1">
                    <span className="font-semibold">Location:</span> <span className="font-normal text-foreground/90">{locationLabel}</span>
                  </p>
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Light:</span> <span className="font-normal text-foreground/90">{lightingLabel}</span>
                  </p>
                </div>
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex gap-2 flex-wrap">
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
                </div>
              </div>
              {!hideDownloadButton && (
                <div className="flex-shrink-0 px-4 py-4 border-t border-border space-y-3">
                  <button
                    type="button"
                    onClick={onDownload}
                    disabled={downloading || enhancedPhotos.length === 0}
                    className={cn(
                      "w-full inline-flex items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold min-h-[64px] touch-manipulation",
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
                      className="w-full inline-flex items-center justify-center gap-3 rounded-[12px] border border-border px-8 py-5 text-base font-semibold min-h-[64px] text-foreground hover:bg-muted transition-colors touch-manipulation"
                    >
                      <Share className="h-5 w-5 text-foreground" />
                      Share
                    </button>
                  )}
                </div>
              )}
          </div>

          {/* Mobile: Scene details, view mode, Download/Share (below images) */}
          <div className="flex flex-col gap-4 md:hidden px-3 pb-4">
            <>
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
                          : "bg-muted/50 text-foreground hover:bg-muted"
                      )}
                    >
                      {mode === "comparison" ? "Compare" : mode === "original" ? "Original" : "Improved"}
                    </button>
                  ))}
                </div>
                {!hideDownloadButton && (
                  <div className="flex-shrink-0 space-y-3">
                    <button
                      type="button"
                      onClick={onDownload}
                      disabled={downloading || enhancedPhotos.length === 0}
                      className={cn(
                        "w-full inline-flex items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold min-h-[64px] touch-manipulation",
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
                        className="w-full inline-flex items-center justify-center gap-3 rounded-[12px] border border-border px-8 py-5 text-base font-semibold min-h-[64px] text-foreground hover:bg-muted transition-colors touch-manipulation"
                      >
                        <Share className="h-5 w-5 text-foreground" />
                        Share
                      </button>
                    )}
                  </div>
                )}
            </>
          </div>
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
    <div className="relative aspect-[4/3] rounded-none overflow-hidden border border-border bg-muted/30">
      {viewMode === "comparison" ? (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 bg-muted/80 flex flex-col items-center justify-center gap-2 z-10">
              <Loader2 className="h-10 w-10 animate-spin text-foreground" />
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Finishing the last details</p>
              ) : (
                <p className="text-sm text-muted-foreground">Loading…</p>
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
        <img src={photo.url} alt="Original" className="w-full h-full object-contain" />
      ) : (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 bg-muted/80 flex flex-col items-center justify-center gap-2 z-10">
              <Loader2 className="h-10 w-10 animate-spin text-foreground" />
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Finishing the last details</p>
              ) : (
                <p className="text-sm text-muted-foreground">Loading…</p>
              )}
            </div>
          )}
          <img
            src={photo.enhanced}
            alt="Improved"
            className={cn("w-full h-full object-contain", !enhancedLoaded && "opacity-0 absolute")}
            onLoad={() => setEnhancedLoaded(true)}
          />
        </>
      )}
    </div>
  );
}
