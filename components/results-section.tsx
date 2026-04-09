"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Loader2, Download, Square, Share, Pencil, ChevronLeft, ChevronRight, X } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { Button } from "@/components/ui/button";
import { PhotoGuideTrigger } from "@/components/photo-guide-trigger";
import { normalizePhotoAnalysis } from "@/lib/photo-analysis";
import { LazyMount } from "@/components/lazy-mount";
import { getResultsScreenPreviewUrl } from "@/lib/photo-display-url";
import { cn } from "@/lib/utils";

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
  qaPending?: boolean;
  falStatus?: string;
  falRequestId?: string;
  analysis?: {
    viewAngle?: string;
    shotType?: string;
    photoType?: string;
  } | null;
};

const BASE_PROGRESS_DURATION_MS = 200_000;
const EXTRA_IMAGE_PROGRESS_DURATION_MS = 250_000;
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

function getDisplayImageSrc(src: string, width = 1600, quality = 82) {
  return getResultsScreenPreviewUrl(src, { width, quality });
}

function useDesktopResultsMedia() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mediaQuery.matches);
    sync();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", sync);
      return () => mediaQuery.removeEventListener("change", sync);
    }

    mediaQuery.addListener(sync);
    return () => mediaQuery.removeListener(sync);
  }, []);

  return isDesktop;
}

function normalizeFalState(status?: string | null) {
  const value = typeof status === "string" ? status.trim().toUpperCase() : "";
  return value || null;
}

function getProcessingStatusSummary(photos: UploadedPhoto[]) {
  const activePhotos = photos.filter((photo) => photo.pending || photo.queued || photo.qaPending);
  if (!activePhotos.length) {
    return {
      title: "Processing" as string | null,
      detail: null as string | null,
      showPercent: true,
    };
  }

  const statuses = activePhotos.map((photo) => normalizeFalState(photo.falStatus));

  if (activePhotos.some((photo, index) => photo.qaPending || statuses[index] === "RESULT_PENDING")) {
    return {
      title: "Finalizing result",
      detail: "The edit finished. We are fetching and validating the image.",
      showPercent: true,
    };
  }

  if (statuses.includes("IN_PROGRESS")) {
    return {
      title: null,
      detail: null,
      showPercent: true,
    };
  }

  if (statuses.includes("IN_QUEUE")) {
    return {
      title: null,
      detail: null,
      showPercent: true,
    };
  }

  if (
    activePhotos.some(
      (photo, index) => statuses[index] === "SUBMITTING" || (photo.pending && !photo.falRequestId)
    )
  ) {
    return {
      title: null,
      detail: null,
      showPercent: true,
    };
  }

  return {
    title: null,
    detail: null,
    showPercent: true,
  };
}

function DesktopStage({
  children,
  onPrev,
  onNext,
  showPrev,
  showNext,
  className,
}: {
  children: React.ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  showPrev?: boolean;
  showNext?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative flex-1 self-stretch min-h-0 min-w-0 flex items-center justify-center bg-muted/70 px-16 py-5 lg:px-24 lg:py-6 xl:px-28", className)}>
      {showPrev && onPrev && (
        <button
          type="button"
          onClick={onPrev}
          className="absolute left-5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          aria-label="Previous photo"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      {showNext && onNext && (
        <button
          type="button"
          onClick={onNext}
          className="absolute right-5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          aria-label="Next photo"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}
      <div className="flex w-full min-w-0 max-w-[1020px] min-h-0 flex-col items-center justify-center xl:max-w-[1140px]">
        {children}
      </div>
    </div>
  );
}

function ResultsMediaFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative aspect-[4/3] w-full min-w-0 max-w-full overflow-hidden bg-transparent md:aspect-[3/2] md:max-w-[1020px] xl:max-w-[1140px]">
      {children}
    </div>
  );
}

function DesktopCompareViewer({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Improved",
  imageLoading,
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  imageLoading: "eager" | "lazy";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeClipRef = useRef<HTMLDivElement>(null); // Original: muestra 0 → position%
  const afterClipRef = useRef<HTMLDivElement>(null);  // Improved: muestra position% → 100%
  const dividerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const labelBeforeRef = useRef<HTMLSpanElement>(null);
  const labelAfterRef = useRef<HTMLSpanElement>(null);
  const latestXRef = useRef<number | null>(50);
  const pendingXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const stopDraggingRef = useRef<() => void>(() => {});
  const [position, setPosition] = useState(50);

  const applyVisualPosition = useCallback((x: number) => {
    if (beforeClipRef.current) beforeClipRef.current.style.clipPath = `inset(0 ${100 - x}% 0 0)`;
    if (afterClipRef.current) afterClipRef.current.style.clipPath = `inset(0 0 0 ${x}%)`;
    if (dividerRef.current) dividerRef.current.style.left = `${x}%`;
    if (handleRef.current) handleRef.current.style.left = `${x}%`;
    if (labelBeforeRef.current) labelBeforeRef.current.style.opacity = x > 12 ? "1" : "0";
    if (labelAfterRef.current) labelAfterRef.current.style.opacity = x < 88 ? "1" : "0";
  }, []);

  const flushVisualPosition = useCallback(() => {
    rafRef.current = null;
    if (pendingXRef.current === null) return;
    const next = pendingXRef.current;
    latestXRef.current = next;
    applyVisualPosition(next);
  }, [applyVisualPosition]);

  const updatePosition = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;

    const next = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    pendingXRef.current = next;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(flushVisualPosition);
    }
  }, [flushVisualPosition]);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    updatePosition(e.clientX);
  }, [updatePosition]);

  const stopDragging = useCallback(() => {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", stopDraggingRef.current);
    window.removeEventListener("pointercancel", stopDraggingRef.current);
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingXRef.current !== null) {
      latestXRef.current = pendingXRef.current;
      applyVisualPosition(pendingXRef.current);
      setPosition(pendingXRef.current);
    }
  }, [applyVisualPosition, handlePointerMove]);
  useEffect(() => {
    stopDraggingRef.current = stopDragging;
  }, [stopDragging]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    updatePosition(e.clientX);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopDragging, { once: true });
    window.addEventListener("pointercancel", stopDragging, { once: true });
  }, [handlePointerMove, stopDragging, updatePosition]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    let next = position;

    if (e.key === "ArrowLeft") next = Math.max(0, position - 5);
    else if (e.key === "ArrowRight") next = Math.min(100, position + 5);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    else return;

    e.preventDefault();
    pendingXRef.current = next;
    latestXRef.current = next;
    setPosition(next);
    applyVisualPosition(next);
  }, [applyVisualPosition, position]);

  useEffect(() => {
    latestXRef.current = position;
    applyVisualPosition(position);
  }, [applyVisualPosition, position]);

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handlePointerMove, stopDragging]);

  return (
    <div
      ref={containerRef}
      className="relative hidden h-full w-full select-none overflow-hidden bg-black/5 md:block md:touch-none"
      onPointerDown={handlePointerDown}
      role="slider"
      aria-label={`Compare before and after: ${Math.round(position)}%`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Improved: fija, recorte muestra position% → 100% (derecha) */}
      <div
        ref={afterClipRef}
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          className="absolute inset-0 h-full w-full object-cover scale-[1.035]"
          loading={imageLoading}
          fetchPriority={imageLoading === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      </div>
      {/* Original: fija, recorte muestra 0 → position% (izquierda) */}
      <div
        ref={beforeClipRef}
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 h-full w-full object-cover scale-[1.035]"
          loading={imageLoading}
          fetchPriority={imageLoading === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      </div>
      <div
        ref={dividerRef}
        className="absolute inset-y-0 z-10 w-px bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] will-change-[left]"
        style={{ left: `${position}%`, transform: "translateX(-0.5px)" }}
      />
      <div
        ref={handleRef}
        className="absolute top-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 shadow-lg backdrop-blur will-change-[left]"
        style={{ left: `${position}%` }}
      >
        <img src="/icon.png" alt="" className="h-5 w-5 object-contain" aria-hidden />
      </div>
      <span
        ref={labelBeforeRef}
        className="absolute left-4 top-4 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
        style={{ opacity: position > 12 ? 1 : 0 }}
      >
        {beforeLabel}
      </span>
      <span
        ref={labelAfterRef}
        className="absolute right-4 top-4 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
        style={{ opacity: position < 88 ? 1 : 0 }}
      >
        {afterLabel}
      </span>
    </div>
  );
}

export function ResultsSection({
  photos,
  processingIndices,
  processing,
  processingStartTime,
  error,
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
  error?: string | null;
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
  const enhancedPhotos = photos
    .map((p, i) => ({ ...p, index: i }))
    .filter((p) => p.enhanced);
  const activeCarouselIndex = Math.min(carouselIndex, Math.max(0, enhancedPhotos.length - 1));
  const activeEnhancedPhoto = enhancedPhotos[activeCarouselIndex] ?? enhancedPhotos[0] ?? null;

  const scrollCarouselTo = useCallback((index: number) => {
    const target = Math.max(0, Math.min(index, enhancedPhotos.length - 1));
    setCarouselIndex(target);
  }, [enhancedPhotos.length]);

  const remainingCount = processingIndices.filter((i) => !photos[i]?.enhanced).length;
  const doneCount = enhancedPhotos.length;
  const totalProcessing = doneCount + remainingCount;
  const isLoading = processing && totalProcessing > 0;
  const progressDurationMs = estimateProgressDurationMs(totalProcessing || 1);
  const loadingStatus = getProcessingStatusSummary(photos);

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
          {loadingStatus.title || loadingStatus.detail ? (
            <div className="flex flex-col items-center gap-1 px-4 text-center">
              {loadingStatus.title ? (
                <p className="text-sm font-medium text-foreground">{loadingStatus.title}</p>
              ) : null}
              {loadingStatus.detail ? (
                <p className="max-w-xs text-xs text-muted-foreground">{loadingStatus.detail}</p>
              ) : null}
            </div>
          ) : null}
          <p className="text-sm text-muted-foreground text-center px-4 max-w-xs">
            {LOADING_BENEFITS[benefitIndex]}
          </p>
          {showDelayedMessage ? (
            <p className="text-xs text-muted-foreground text-center px-4 max-w-xs">
              This is taking longer than usual. Your remaining photos are still processing.
            </p>
          ) : null}
          {error ? (
            <div className="mx-4 max-w-md rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
              {error}
            </div>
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
          {/* Left: Images + Mobile controls. Mobile: scroll area + Download/Share fixed at bottom */}
          <div className="relative flex flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden md:items-center md:justify-center md:self-stretch md:p-2 md:bg-muted md:overflow-hidden">
            {onClose && !isLoading && (
              <button
                type="button"
                onClick={onClose}
                className="absolute left-4 top-4 z-20 hidden h-10 w-10 items-center justify-center rounded-[12px] border border-border bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background md:flex"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {/* Desktop: carousel/comparison — direct child, fills container, same dimensions as Original/Improved */}
            {enhancedPhotos.length === 1 ? (
              <DesktopStage className="hidden md:flex">
                <ResultPhotoView
                  key={`${enhancedPhotos[0]!.index}-${viewMode}`}
                  photo={{
                    url: enhancedPhotos[0]!.url,
                    enhanced: enhancedPhotos[0]!.enhanced!,
                    index: enhancedPhotos[0]!.index,
                  }}
                  viewMode={viewMode}
                  isLoading={isLoading}
                  eager
                />
              </DesktopStage>
            ) : (
              <DesktopStage
                className="hidden md:flex"
                onPrev={() => scrollCarouselTo(activeCarouselIndex - 1)}
                onNext={() => scrollCarouselTo(activeCarouselIndex + 1)}
                showPrev={activeCarouselIndex > 0}
                showNext={activeCarouselIndex < enhancedPhotos.length - 1}
              >
                {activeEnhancedPhoto ? (
                  <ResultPhotoView
                    key={`${activeEnhancedPhoto.index}-${viewMode}`}
                    photo={{
                      url: activeEnhancedPhoto.url,
                      enhanced: activeEnhancedPhoto.enhanced!,
                      index: activeEnhancedPhoto.index,
                      analysis: activeEnhancedPhoto.analysis,
                    }}
                    viewMode={viewMode}
                    isLoading={isLoading}
                    eager
                  />
                ) : (
                  <div className="aspect-[4/3] w-full max-w-[1020px] bg-muted/30 md:aspect-[3/2] xl:max-w-[1140px]" aria-hidden />
                )}
                <div className="flex justify-center gap-1.5 pt-2 flex-shrink-0 pb-2" aria-label="Photo navigation">
                  {enhancedPhotos.map((_, dot) => (
                    <span
                      key={dot}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        dot === activeCarouselIndex ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/60"
                      )}
                    />
                  ))}
                </div>
              </DesktopStage>
            )}
            {/* Mobile: scrollable content (title + guide, Scene details, progress, images) */}
            <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden scrollbar-hide md:hidden">
            <div className="flex flex-col shrink-0 border-b border-border px-4 py-3 md:hidden">
              <PhotoGuideTrigger
                photos={photos.map((p) => ({ url: p.url, analysis: p.analysis ? normalizePhotoAnalysis(p.analysis) : undefined }))}
              />
            </div>
            {/* Mobile: Scene details + pills below header */}
            <div className="flex flex-col shrink-0 border-b border-border">
              <div className="p-4 flex flex-col gap-1.5">
                <p className="text-xs font-medium text-foreground/70 uppercase tracking-wide">Scene details</p>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Location:</span> <span className="font-normal text-foreground/90">{locationLabel}</span>
                </p>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Light:</span> <span className="font-normal text-foreground/90">{lightingLabel}</span>
                </p>
              </div>
              <div className="h-px bg-border" aria-hidden />
              <div className="p-4 flex gap-2 flex-wrap">
                {(["comparison", "original", "enhanced"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      viewMode === mode ? "bg-foreground text-background" : "bg-muted/50 text-foreground hover:bg-muted"
                    )}
                  >
                    {mode === "comparison" ? "Compare" : mode === "original" ? "Original" : "Improved"}
                  </button>
                ))}
              </div>
            </div>
            {/* Mobile only: progress bar above images */}
            {isLoading ? (
              <div className="flex md:hidden items-center justify-between gap-4 rounded-none border border-border bg-muted/30 px-4 py-3 shrink-0">
                <div className="min-w-0">
                  {loadingStatus.title ? (
                    <p className="text-sm font-medium text-foreground">{loadingStatus.title}</p>
                  ) : null}
                  {loadingStatus.detail ? (
                    <p className="text-xs text-muted-foreground">{loadingStatus.detail}</p>
                  ) : null}
                  <p className="text-[11px] text-muted-foreground/90">
                    {doneCount} of {totalProcessing} images complete
                  </p>
                  {showDelayedMessage ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      This is taking longer than usual. Your remaining photos are still processing.
                    </p>
                  ) : null}
                  {error ? (
                    <p className="mt-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      {error}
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
              <div className="min-w-0 w-full flex-1 min-h-0 overflow-hidden">
                <ResultPhotoView
                  key={`${enhancedPhotos[0]!.index}-${viewMode}`}
                  photo={{
                    url: enhancedPhotos[0]!.url,
                    enhanced: enhancedPhotos[0]!.enhanced!,
                    index: enhancedPhotos[0]!.index,
                  }}
                  viewMode={viewMode}
                  isLoading={isLoading}
                  eager
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-4 min-h-0 min-w-0 overflow-y-auto">
                <div className="flex flex-col gap-5 min-w-0">
                  {enhancedPhotos.map((p, listIndex) => (
                    <LazyMount
                      key={p.index}
                      className="min-w-0"
                      eager={listIndex === 0}
                      rootMargin="500px"
                      fallback={
                        <div
                          className="aspect-[4/3] w-full rounded-none border border-border bg-muted/30"
                          aria-hidden
                        />
                      }
                    >
                      <ResultPhotoView
                        key={`${p.index}-${viewMode}`}
                        photo={{ url: p.url, enhanced: p.enhanced!, index: p.index, analysis: p.analysis }}
                        viewMode={viewMode}
                        isLoading={isLoading}
                        eager={listIndex === 0}
                      />
                    </LazyMount>
                  ))}
                </div>
              </div>
            )}
            </div>
            {/* Mobile: Download/Share - fixed at bottom */}
            <div className="flex flex-col gap-4 md:hidden p-4 flex-shrink-0 border-t border-border bg-background">
              {!hideDownloadButton && (
                <div className="flex flex-col gap-3">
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
          </div>

          {/* Right: Controls (desktop only) */}
          <div className="hidden md:flex md:w-[340px] md:shrink-0 md:flex-col md:border-l md:border-border md:bg-background md:overflow-hidden">
              <div className="flex flex-1 flex-col min-h-0 overflow-y-auto">
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground flex-1">{title ?? "Untitled"}</p>
                    {onEditTitle && (
                      <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" aria-label="Edit title" onClick={onEditTitle}>
                        <Pencil className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                  <PhotoGuideTrigger
                    photos={photos.map((p) => ({ url: p.url, analysis: p.analysis ? normalizePhotoAnalysis(p.analysis) : undefined }))}
                    className="mt-2 block"
                  />
                </div>
                {/* Desktop: progress bar in panel when generating */}
                {isLoading && (
                  <div className="mx-4 mt-2 mb-2 rounded-none border border-border bg-muted/30 px-4 py-3 shrink-0">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {loadingStatus.title ? (
                            <p className="text-sm font-medium text-foreground truncate">{loadingStatus.title}</p>
                          ) : null}
                          {loadingStatus.detail ? (
                            <p className="text-xs text-muted-foreground">{loadingStatus.detail}</p>
                          ) : null}
                          <p className="text-[11px] text-muted-foreground/90">
                            {doneCount} of {totalProcessing} images complete
                          </p>
                          {showDelayedMessage && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Taking longer than usual…
                            </p>
                          )}
                          {error ? (
                            <p className="mt-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                              {error}
                            </p>
                          ) : null}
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
        </div>
      )}
    </section>
  );
}

function ResultPhotoView({
  photo,
  viewMode,
  isLoading,
  eager = false,
}: {
  photo: { url: string; enhanced: string; index: number; analysis?: UploadedPhoto["analysis"] };
  viewMode: "comparison" | "original" | "enhanced";
  isLoading?: boolean;
  eager?: boolean;
}) {
  const [enhancedLoaded, setEnhancedLoaded] = useState(false);
  const isDesktop = useDesktopResultsMedia();
  const isOriginal = viewMode === "original";
  const imageLoading = eager ? "eager" : "lazy";
  const imageFetchPriority = eager ? "high" : "low";
  const previewWidth = isDesktop ? 1600 : 960;
  const previewQuality = isDesktop ? 82 : 74;
  const originalDisplaySrc = getDisplayImageSrc(photo.url, previewWidth, previewQuality);
  const enhancedDisplaySrc = getDisplayImageSrc(photo.enhanced, previewWidth, previewQuality);

  return (
    <ResultsMediaFrame>
      {viewMode === "comparison" ? (
        <>
          {isDesktop ? (
            <DesktopCompareViewer
              beforeSrc={originalDisplaySrc}
              afterSrc={enhancedDisplaySrc}
              beforeLabel="Original"
              afterLabel="Improved"
              imageLoading={imageLoading}
            />
          ) : (
            <div className="h-full w-full">
              <BeforeAfterSlider
                beforeSrc={originalDisplaySrc}
                afterSrc={enhancedDisplaySrc}
                beforeLabel="Original"
                afterLabel="Improved"
                className="h-full w-full"
                imageLoading={imageLoading}
                unoptimized
              />
            </div>
          )}
        </>
      ) : isOriginal ? (
        <img
          src={originalDisplaySrc}
          alt="Original"
          className="h-full w-full object-cover md:scale-[1.035]"
          loading={imageLoading}
          fetchPriority={imageFetchPriority}
          decoding="async"
        />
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
            src={enhancedDisplaySrc}
            alt="Improved"
            className={cn("h-full w-full object-cover md:scale-[1.035]", !enhancedLoaded && "opacity-0 absolute")}
            loading={imageLoading}
            fetchPriority={imageFetchPriority}
            decoding="async"
            onLoad={() => setEnhancedLoaded(true)}
          />
        </>
      )}
    </ResultsMediaFrame>
  );
}
