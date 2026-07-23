"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Loader2, Download, Square, Share, ChevronLeft, ChevronRight, X } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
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

function ResultsHeaderIconButton({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "group relative z-10 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 px-1 text-foreground transition-opacity hover:opacity-70 disabled:opacity-40",
        className
      )}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </button>
  );
}

function DesktopStage({
  children,
  title,
  onClose,
  onShare,
  onPrev,
  onNext,
  showPrev,
  showNext,
  footer,
}: {
  children: React.ReactNode;
  title?: string | null;
  onClose?: () => void;
  onShare?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  showPrev?: boolean;
  showNext?: boolean;
  footer?: React.ReactNode;
}) {
  const navButtonClassName =
    "flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background";

  return (
    <div className="hidden h-full min-h-0 w-full flex-1 flex-col bg-muted/70 md:flex">
      <div className="relative flex shrink-0 items-center gap-3 px-4 py-3">
        {onClose ? (
          <ResultsHeaderIconButton label="Close" onClick={onClose}>
            <X className="h-5 w-5" />
            <span className="text-sm font-medium">Close</span>
          </ResultsHeaderIconButton>
        ) : (
          <div className="h-10 w-[4.5rem] shrink-0" aria-hidden />
        )}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-20">
          <p className="truncate text-sm font-medium text-foreground">{title?.trim() || "Untitled"}</p>
        </div>
        {onShare ? (
          <ResultsHeaderIconButton label="Share" onClick={onShare} className="ml-auto">
            <Share className="h-5 w-5" />
            <span className="text-sm font-medium">Share</span>
          </ResultsHeaderIconButton>
        ) : (
          <div className="ml-auto h-10 w-[4.5rem] shrink-0" aria-hidden />
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-stretch gap-4 p-4">
        <div className="flex items-center justify-center">
          {showPrev && onPrev ? (
            <button
              type="button"
              onClick={onPrev}
              className={navButtonClassName}
              aria-label="Previous photo"
              title="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden />
          )}
        </div>

        <div className="flex min-h-0 min-w-0 flex-col items-center justify-center">
          <div className="relative min-h-0 w-full flex-1">
            <div className="absolute inset-0 flex items-center justify-center">{children}</div>
          </div>
          {footer ? <div className="flex shrink-0 justify-center py-4">{footer}</div> : null}
        </div>

        <div className="flex items-center justify-center">
          {showNext && onNext ? (
            <button
              type="button"
              onClick={onNext}
              className={navButtonClassName}
              aria-label="Next photo"
              title="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden />
          )}
        </div>
      </div>
    </div>
  );
}

function ResultsMediaFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex aspect-[4/3] w-full min-w-0 max-w-full items-center justify-center overflow-hidden bg-transparent md:aspect-auto md:h-full md:max-h-full">
      {children}
    </div>
  );
}

function getContainedImageRect(
  containerW: number,
  containerH: number,
  imageW: number,
  imageH: number
) {
  if (containerW <= 0 || containerH <= 0 || imageW <= 0 || imageH <= 0) {
    return { left: 0, top: 0, width: Math.max(containerW, 0), height: Math.max(containerH, 0) };
  }
  const scale = Math.min(containerW / imageW, containerH / imageH);
  const width = imageW * scale;
  const height = imageH * scale;
  return {
    left: (containerW - width) / 2,
    top: (containerH - height) / 2,
    width,
    height,
  };
}

function DesktopCompareViewer({
  beforeSrc,
  afterSrc,
  beforeLabel = "Before",
  afterLabel = "After",
  imageLoading,
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  imageLoading: "eager" | "lazy";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeClipRef = useRef<HTMLDivElement>(null);
  const afterClipRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const labelBeforeRef = useRef<HTMLSpanElement>(null);
  const labelAfterRef = useRef<HTMLSpanElement>(null);
  const latestXRef = useRef<number | null>(50);
  const pendingXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const stopDraggingRef = useRef<() => void>(() => {});
  const [position, setPosition] = useState(50);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [contentRect, setContentRect] = useState({ left: 0, top: 0, width: 0, height: 0 });

  const syncContentRect = useCallback(() => {
    const container = containerRef.current;
    if (!container || !imageSize) return;
    const { width, height } = container.getBoundingClientRect();
    setContentRect(getContainedImageRect(width, height, imageSize.width, imageSize.height));
  }, [imageSize]);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.src = afterSrc;
  }, [afterSrc]);

  useEffect(() => {
    syncContentRect();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => syncContentRect());
    observer.observe(container);
    return () => observer.disconnect();
  }, [syncContentRect]);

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

  const labelInset = 12;
  const hasContentRect = contentRect.width > 0 && contentRect.height > 0;

  return (
    <div
      ref={containerRef}
      className="relative hidden h-full w-full select-none overflow-hidden md:block md:touch-none"
      onPointerDown={handlePointerDown}
      role="slider"
      aria-label={`Compare before and after: ${Math.round(position)}%`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={afterClipRef}
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          className="absolute inset-0 h-full w-full object-contain object-center"
          loading={imageLoading}
          fetchPriority={imageLoading === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      </div>
      <div
        ref={beforeClipRef}
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 h-full w-full object-contain object-center"
          loading={imageLoading}
          fetchPriority={imageLoading === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      </div>
      <div
        ref={dividerRef}
        className="absolute z-10 w-px bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] will-change-[left]"
        style={{
          left: `${position}%`,
          top: hasContentRect ? contentRect.top : 0,
          height: hasContentRect ? contentRect.height : "100%",
          transform: "translateX(-0.5px)",
        }}
      />
      <div
        ref={handleRef}
        className="absolute z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 shadow-lg backdrop-blur will-change-[left]"
        style={{
          left: `${position}%`,
          top: hasContentRect ? contentRect.top + contentRect.height / 2 : "50%",
        }}
      >
        <img src="/icon.png" alt="" className="h-5 w-5 object-contain" aria-hidden />
      </div>
      <span
        ref={labelBeforeRef}
        className="absolute z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
        style={{
          left: hasContentRect ? contentRect.left + labelInset : 12,
          top: hasContentRect ? contentRect.top + labelInset : 12,
          opacity: position > 12 ? 1 : 0,
        }}
      >
        {beforeLabel}
      </span>
      <span
        ref={labelAfterRef}
        className="absolute z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
        style={{
          left: hasContentRect
            ? contentRect.left + contentRect.width - labelInset
            : undefined,
          right: hasContentRect ? undefined : 12,
          top: hasContentRect ? contentRect.top + labelInset : 12,
          transform: hasContentRect ? "translateX(-100%)" : undefined,
          opacity: position < 88 ? 1 : 0,
        }}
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
  onClose,
  title,
  onEditTitle: _onEditTitle,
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
  onClose?: () => void;
  title?: string | null;
  onEditTitle?: () => void;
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
          {/* Desktop: photo stage */}
          <div className="relative hidden min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:flex">
            <DesktopStage
              title={title}
              onClose={!isLoading ? onClose : undefined}
              onShare={onShare}
              onPrev={() => scrollCarouselTo(activeCarouselIndex - 1)}
              onNext={() => scrollCarouselTo(activeCarouselIndex + 1)}
              showPrev={enhancedPhotos.length > 1 && activeCarouselIndex > 0}
              showNext={enhancedPhotos.length > 1 && activeCarouselIndex < enhancedPhotos.length - 1}
              footer={
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {enhancedPhotos.length === 0 ? 0 : activeCarouselIndex + 1} / 15
                  </p>
                  <div className="flex min-h-1.5 justify-center gap-1.5" aria-label="Photo navigation">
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
                </div>
              }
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
                <div className="h-full w-full bg-muted/30" aria-hidden />
              )}
            </DesktopStage>
          </div>

          {/* Mobile: scroll area + Download/Share fixed at bottom */}
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:hidden">
            <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto scrollbar-hide">
              <div className="flex shrink-0 flex-col border-b border-border px-4 py-3">
                <PhotoGuideTrigger
                  photos={photos.map((p) => ({
                    url: p.url,
                    analysis: p.analysis ? normalizePhotoAnalysis(p.analysis) : undefined,
                  }))}
                />
              </div>
              <div className="flex shrink-0 flex-col border-b border-border">
                <div className="flex flex-col gap-1.5 p-4">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Location:</span>{" "}
                    <span className="font-normal text-foreground/90">{locationLabel}</span>
                  </p>
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Light:</span>{" "}
                    <span className="font-normal text-foreground/90">{lightingLabel}</span>
                  </p>
                </div>
                <div className="h-px bg-border" aria-hidden />
                <div className="flex flex-wrap gap-2 p-4">
                  {(["original", "comparison", "enhanced"] as const).map((mode) => (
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
                      {mode === "comparison" ? "Compare" : mode === "original" ? "Before" : "After"}
                    </button>
                  ))}
                </div>
              </div>
              {isLoading ? (
                <div className="flex shrink-0 items-center justify-between gap-4 border border-border bg-muted/30 px-4 py-3">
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
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold tabular-nums">{progressPercent}%</span>
                    <button
                      type="button"
                      onClick={onStop}
                      className="flex items-center gap-2 rounded-[12px] border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                      aria-label="Stop"
                    >
                      <Square className="h-3.5 w-3.5 fill-current text-muted-foreground" />
                      Stop
                    </button>
                  </div>
                </div>
              ) : null}
              {enhancedPhotos.length === 1 ? (
                <div className="min-h-0 w-full min-w-0 flex-1 overflow-hidden">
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
                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto">
                  <div className="flex min-w-0 flex-col gap-5">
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
            <div className="flex shrink-0 flex-col gap-4 border-t border-border bg-background p-4">
              {!hideDownloadButton && (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={onDownload}
                    disabled={downloading || enhancedPhotos.length === 0}
                    className={cn(
                      "inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold",
                      "bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    )}
                  >
                    {downloading ? (
                      "Preparing…"
                    ) : (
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
                      className="inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] border border-border px-8 py-5 text-base font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      <Share className="h-5 w-5 text-foreground" />
                      Share
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Desktop sidebar */}
          <aside className="hidden w-[340px] shrink-0 flex-col overflow-hidden border-l border-border bg-background md:flex">
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              {isLoading && (
                <div className="mx-4 mb-2 mt-4 shrink-0 rounded-none border border-border bg-muted/30 px-4 py-3">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {loadingStatus.title ? (
                          <p className="truncate text-sm font-medium text-foreground">{loadingStatus.title}</p>
                        ) : null}
                        {loadingStatus.detail ? (
                          <p className="text-xs text-muted-foreground">{loadingStatus.detail}</p>
                        ) : null}
                        <p className="text-[11px] text-muted-foreground/90">
                          {doneCount} of {totalProcessing} images complete
                        </p>
                        {showDelayedMessage && (
                          <p className="mt-0.5 text-xs text-muted-foreground">Taking longer than usual…</p>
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
                        className="flex items-center gap-2 rounded-[12px] border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                        aria-label="Stop"
                      >
                        <Square className="h-3.5 w-3.5 fill-current text-muted-foreground" />
                        Stop
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <div className="px-4 py-4">
                <div className="flex w-full items-center justify-center gap-1 rounded-[12px] border border-border p-1">
                  {(["original", "comparison", "enhanced"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewMode(mode)}
                      className={cn(
                        "flex-1 rounded-[10px] px-2 py-2.5 text-center text-sm font-medium transition-colors",
                        viewMode === mode
                          ? "bg-foreground text-background"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {mode === "comparison" ? "Compare" : mode === "original" ? "Before" : "After"}
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-sm text-foreground">
                  <span className="font-semibold">Location:</span>{" "}
                  <span className="font-normal text-foreground/90">{locationLabel}</span>
                </p>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Light:</span>{" "}
                  <span className="font-normal text-foreground/90">{lightingLabel}</span>
                </p>
              </div>
            </div>
            {!hideDownloadButton && (
              <div className="shrink-0 border-t border-border px-4 py-4">
                <button
                  type="button"
                  onClick={onDownload}
                  disabled={downloading || enhancedPhotos.length === 0}
                  className={cn(
                    "inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold",
                    "bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  )}
                >
                  {downloading ? (
                    "Preparing…"
                  ) : (
                    <>
                      <Download className="h-5 w-5" />
                      Download
                    </>
                  )}
                </button>
              </div>
            )}
          </aside>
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
  const previewQuality = 100;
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
              beforeLabel="Before"
              afterLabel="After"
              imageLoading={imageLoading}
            />
          ) : (
            <div className="h-full w-full">
              <BeforeAfterSlider
                beforeSrc={originalDisplaySrc}
                afterSrc={enhancedDisplaySrc}
                beforeLabel="Before"
                afterLabel="After"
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
          alt="Before"
          className="h-full w-full object-contain"
          loading={imageLoading}
          fetchPriority={imageFetchPriority}
          decoding="async"
        />
      ) : (
        <>
          {!enhancedLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-muted/80">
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
            alt="After"
            className={cn(
              "h-full w-full object-contain",
              !enhancedLoaded && "absolute opacity-0"
            )}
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
