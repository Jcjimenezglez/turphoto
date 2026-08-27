"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Loader2, Download, Square, Share, ChevronLeft, ChevronRight, X, Pencil, Warehouse } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { LazyMount } from "@/components/lazy-mount";
import { getResultsScreenPreviewUrl } from "@/lib/photo-display-url";
import { getContainedImageRect } from "@/lib/contained-image-rect";
import { ContainedMediaFrame } from "@/components/contained-media-frame";
import { MobileAdaptivePhotoStage } from "@/components/mobile-adaptive-photo-stage";
import { RESIZE_PRESETS, type ResizePresetId } from "@/lib/resize-presets";
import { cn } from "@/lib/utils";
import { ContinueEditSheet } from "@/components/continue-edit-sheet";
import { SaveToGarageSheet } from "@/components/save-to-garage-sheet";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  listContinueEditPhotos,
  shouldSkipContinueEditPicker,
  type ContinueEditInput,
  type ContinueEditManualIdentity,
} from "@/lib/continue-edit";

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
  qaPending?: boolean;
  falStatus?: string;
  falRequestId?: string;
  shotId?: string;
  width?: number;
  height?: number;
  analysis?: {
    viewAngle?: string;
    shotType?: string;
    photoType?: string;
  } | null;
  analysisPayload?: unknown;
  manualIdentity?: ContinueEditManualIdentity | null;
};

const LOADING_BENEFITS = [
  "4K resolution for listing-quality photos",
  "Meets common marketplace photo guidelines",
  "More bookings with professional car photos",
  "Location and lighting chosen for your car",
  "Lighting optimized for each shot",
  "Professional backgrounds that match your vehicle",
  "Consistent style across all photos",
  "Listing-ready export in one click",
  "Preserving logos, badges, and custom details",
  "Optimizing reflections and material appearance",
];

/** Soft time budget so the % moves before the first photo lands. */
const BASE_PROGRESS_DURATION_MS = 200_000;
const EXTRA_IMAGE_PROGRESS_DURATION_MS = 90_000;

function estimateProgressDurationMs(totalProcessing: number) {
  return BASE_PROGRESS_DURATION_MS + Math.max(0, totalProcessing - 1) * EXTRA_IMAGE_PROGRESS_DURATION_MS;
}

/**
 * Count floor (done/total) + time fill so UI never sits at 0% while waiting.
 * Time never reaches 100% alone — only real completion does.
 */
function computeLoadingProgressPercent(options: {
  doneCount: number;
  totalProcessing: number;
  elapsedMs: number;
}) {
  const total = Math.max(1, options.totalProcessing);
  const done = Math.min(Math.max(0, options.doneCount), total);
  if (done >= total) return 100;

  const countPct = (done / total) * 100;
  const durationMs = estimateProgressDurationMs(total);
  const timePct = Math.min(95, (Math.max(0, options.elapsedMs) / durationMs) * 100);
  // Soft-cap just under the next completed-photo milestone so a long wait
  // on photo 1 of 4 tops out near ~24%, then jumps when it lands.
  const nextMilestone = ((done + 1) / total) * 100;
  const softCap = Math.min(95, nextMilestone - 1);
  return Math.max(0, Math.min(softCap, Math.max(countPct, timePct)));
}

const compareNaturalSizeCache = new Map<string, { width: number; height: number }>();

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

function KeepEditingButton({
  onClick,
  variant = "outline",
}: {
  onClick: () => void;
  variant?: "outline" | "primary";
}) {
  const isPrimary = variant === "primary";
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 text-base font-semibold",
        isPrimary
          ? "min-h-[64px] bg-primary py-5 text-primary-foreground transition-opacity hover:opacity-90"
          : "min-h-[64px] border border-border bg-background py-5 text-foreground transition-colors hover:bg-muted"
      )}
    >
      <Pencil className="h-5 w-5" />
      Keep editing
    </button>
  );
}

function SaveToGarageButton({
  onClick,
  compact = false,
}: {
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex w-full touch-manipulation items-center justify-center rounded-[12px] border border-border bg-background font-semibold text-foreground transition-colors hover:bg-muted",
        compact ? "min-h-12 gap-2 px-3 py-3 text-sm" : "min-h-[64px] gap-3 px-8 py-5 text-base"
      )}
    >
      <Warehouse className={compact ? "h-4 w-4" : "h-5 w-5"} />
      Save to Garage
    </button>
  );
}

function SecondaryDownloadButton({
  onClick,
  downloading,
  disabled,
}: {
  onClick: () => void;
  downloading: boolean;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-3 py-3 text-sm font-semibold text-foreground",
        "transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
      )}
    >
      {downloading ? (
        "Preparing…"
      ) : (
        <>
          <Download className="h-4 w-4" />
          Download
        </>
      )}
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
    <div className="hidden h-full min-h-0 w-full flex-1 flex-col bg-[#F6F5F1] md:flex">
      <div className="relative flex shrink-0 items-center gap-3 px-4 py-3">
        {onClose ? (
          <ResultsHeaderIconButton label="Close" onClick={onClose}>
            <X className="h-5 w-5" />
          </ResultsHeaderIconButton>
        ) : (
          <div className="h-10 w-10 shrink-0" aria-hidden />
        )}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-20">
          <p className="truncate text-sm font-medium text-foreground">{title?.trim() || "Untitled"}</p>
        </div>
        {onShare ? (
          <ResultsHeaderIconButton label="Share" onClick={onShare} className="ml-auto">
            <Share className="h-5 w-5" />
          </ResultsHeaderIconButton>
        ) : (
          <div className="ml-auto h-10 w-10 shrink-0" aria-hidden />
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

function ResultsMediaFrame({
  children,
  fitSrc,
  maxHeightRatio,
}: {
  children: React.ReactNode;
  fitSrc?: string;
  maxHeightRatio?: number;
}) {
  const isDesktop = useDesktopResultsMedia();

  if (isDesktop) {
    return (
      <div className="relative flex h-full min-h-0 w-full min-w-0 max-w-full items-center justify-center overflow-hidden bg-transparent">
        {children}
      </div>
    );
  }

  if (fitSrc) {
    return (
      <MobileAdaptivePhotoStage src={fitSrc} maxHeightRatio={maxHeightRatio}>
        {children}
      </MobileAdaptivePhotoStage>
    );
  }

  return (
    <div className="relative flex h-[min(50vh,420px)] w-full min-w-0 max-w-full items-center justify-center overflow-hidden bg-transparent">
      {children}
    </div>
  );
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
  const stageRef = useRef<HTMLDivElement>(null);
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
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [beforeReady, setBeforeReady] = useState(false);
  const [afterReady, setAfterReady] = useState(false);
  const imagesReady = beforeReady && afterReady;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setStageSize({ width, height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setBeforeReady(false);
    setAfterReady(false);

    let cancelled = false;

    const loadImage = (
      src: string,
      onReady: () => void,
      onDimensions?: (width: number, height: number) => void
    ) => {
      const img = new window.Image();
      const markReady = () => {
        if (cancelled) return;
        onReady();
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          onDimensions?.(img.naturalWidth, img.naturalHeight);
        }
      };
      img.onload = markReady;
      img.onerror = markReady;
      img.src = src;
      if (img.complete) markReady();
    };

    loadImage(beforeSrc, () => setBeforeReady(true));
    loadImage(afterSrc, () => setAfterReady(true), (width, height) => {
      const next = { width, height };
      compareNaturalSizeCache.set(afterSrc, next);
      setImageSize(next);
    });

    const cached = compareNaturalSizeCache.get(afterSrc);
    if (cached) {
      setImageSize(cached);
    }

    return () => {
      cancelled = true;
    };
  }, [afterSrc, beforeSrc]);

  const box =
    imageSize && stageSize.width > 0 && stageSize.height > 0
      ? getContainedImageRect(stageSize.width, stageSize.height, imageSize.width, imageSize.height)
      : null;

  const fallbackBox =
    stageSize.width > 0 && stageSize.height > 0
      ? getContainedImageRect(stageSize.width, stageSize.height, 3, 2)
      : null;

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
      ref={stageRef}
      className="relative hidden h-full w-full md:flex md:items-center md:justify-center"
    >
      <div
        ref={containerRef}
        className="relative select-none overflow-hidden md:touch-none"
        style={
          box
            ? { width: box.width, height: box.height }
            : fallbackBox
              ? { width: fallbackBox.width, height: fallbackBox.height }
              : { width: "100%", height: "100%", minHeight: 280 }
        }
        onPointerDown={imagesReady ? handlePointerDown : undefined}
        role="slider"
        aria-label={`Compare before and after: ${Math.round(position)}%`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        tabIndex={imagesReady ? 0 : -1}
        onKeyDown={imagesReady ? handleKeyDown : undefined}
      >
        {!imagesReady ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-muted/40" aria-hidden />
        ) : null}
        <div
          ref={afterClipRef}
          className="absolute inset-0 will-change-[clip-path]"
          style={{ clipPath: `inset(0 0 0 ${position}%)`, opacity: imagesReady ? 1 : 0 }}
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
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)`, opacity: imagesReady ? 1 : 0 }}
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
          className="absolute inset-y-0 z-10 w-px bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] will-change-[left]"
          style={{
            left: `${position}%`,
            transform: "translateX(-0.5px)",
            opacity: imagesReady ? 1 : 0,
          }}
        />
        <div
          ref={handleRef}
          className="absolute top-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 shadow-lg backdrop-blur will-change-[left]"
          style={{ left: `${position}%`, opacity: imagesReady ? 1 : 0 }}
        >
          <img src="/icon.png" alt="" className="h-5 w-5 object-contain" aria-hidden />
        </div>
        <span
          ref={labelBeforeRef}
          className="absolute left-3 top-3 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
          style={{ opacity: imagesReady && position > 12 ? 1 : 0 }}
        >
          {beforeLabel}
        </span>
        <span
          ref={labelAfterRef}
          className="absolute right-3 top-3 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity"
          style={{ opacity: imagesReady && position < 88 ? 1 : 0 }}
        >
          {afterLabel}
        </span>
      </div>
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
  onContinueEdit,
}: {
  photos: UploadedPhoto[];
  processingIndices: number[];
  processing: boolean;
  processingStartTime: number | null;
  error?: string | null;
  onStop: () => void;
  onDownload: (resizePresetId?: ResizePresetId) => void;
  downloading: boolean;
  locationLabel: string;
  lightingLabel: string;
  hideDownloadButton?: boolean;
  onShare?: () => void;
  onClose?: () => void;
  title?: string | null;
  onContinueEdit?: (inputs: ContinueEditInput[]) => void;
}) {
  const [viewMode, setViewMode] = useState<"comparison" | "original" | "enhanced">("comparison");
  const [timeProgress, setTimeProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [benefitIndex, setBenefitIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [resizePresetId, setResizePresetId] = useState<ResizePresetId>("turo");
  const [continueOpen, setContinueOpen] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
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
  const totalProcessing = Math.max(doneCount + remainingCount, 1);
  const isLoading = processing && doneCount + remainingCount > 0;
  const loadingStatus = getProcessingStatusSummary(photos);
  const continuePhotos = listContinueEditPhotos(
    enhancedPhotos.map((photo) => ({
      url: photo.url,
      enhanced: photo.enhanced,
      shotId: photo.shotId,
      analysis: photo.analysisPayload ?? photo.analysis,
      manualIdentity: photo.manualIdentity,
      width: photo.width,
      height: photo.height,
    }))
  );
  const canContinue = Boolean(onContinueEdit) && !isLoading && continuePhotos.length > 0;
  const canSaveToGarage = !hideDownloadButton && !isLoading && enhancedPhotos.length > 0;
  const skipContinuePicker = shouldSkipContinueEditPicker(continuePhotos);

  const startDefaultContinueEdit = useCallback(() => {
    if (!onContinueEdit) return;
    const photo = continuePhotos[0];
    const inputs = buildContinueEditInputs(photo, defaultContinueEditSelection());
    if (inputs.length) onContinueEdit(inputs);
  }, [continuePhotos, onContinueEdit]);

  const handleKeepEditing = useCallback(() => {
    if (skipContinuePicker) {
      startDefaultContinueEdit();
      return;
    }
    setContinueOpen(true);
  }, [skipContinuePicker, startDefaultContinueEdit]);

  useEffect(() => {
    if (!isLoading || processingStartTime == null) {
      setTimeProgress(isLoading ? 0 : 100);
      setElapsedMs(0);
      return;
    }
    const tick = () => {
      const elapsed = Date.now() - processingStartTime;
      setElapsedMs(elapsed);
      setTimeProgress(
        computeLoadingProgressPercent({
          doneCount,
          totalProcessing,
          elapsedMs: elapsed,
        })
      );
    };
    tick();
    const id = setInterval(tick, 400);
    return () => clearInterval(id);
  }, [isLoading, processingStartTime, doneCount, totalProcessing]);

  useEffect(() => {
    if (!isLoading) return;
    const id = setInterval(() => {
      setBenefitIndex((i) => (i + 1) % LOADING_BENEFITS.length);
    }, 5500);
    return () => clearInterval(id);
  }, [isLoading]);

  const progressPercent = isLoading ? Math.round(timeProgress) : 100;
  const showDelayedMessage =
    isLoading && remainingCount > 0 && elapsedMs >= estimateProgressDurationMs(totalProcessing);
  const hasPartialResults = enhancedPhotos.length > 0;
  const showLoadingOnly = isLoading && !hasPartialResults;

  // Section only shows when processing or has results
  if (!isLoading && enhancedPhotos.length === 0) return null;

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 bg-background">
      {showLoadingOnly ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 rounded-none border border-border bg-[#F6F5F1]">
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
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background md:flex-row">
          {/* Desktop: photo stage */}
          <div className="relative hidden min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:flex">
            <DesktopStage
              title={title}
              onClose={onClose}
              onShare={onShare}
              onPrev={() => scrollCarouselTo(activeCarouselIndex - 1)}
              onNext={() => scrollCarouselTo(activeCarouselIndex + 1)}
              showPrev={enhancedPhotos.length > 1 && activeCarouselIndex > 0}
              showNext={enhancedPhotos.length > 1 && activeCarouselIndex < enhancedPhotos.length - 1}
              footer={
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {enhancedPhotos.length === 0 ? 0 : activeCarouselIndex + 1} / {enhancedPhotos.length}
                  </p>
                </div>
              }
            >
              {activeEnhancedPhoto ? (
                <ResultPhotoView
                  key={viewMode}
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

          {/* Mobile: scroll area + Download fixed at bottom */}
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:hidden">
            <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-background scrollbar-hide">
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
                <div className="w-full min-w-0 bg-background">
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
                  <div className="flex items-center justify-center px-4 py-3">
                    <p className="text-xs tabular-nums text-muted-foreground">
                      1 / {enhancedPhotos.length}
                    </p>
                  </div>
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
                            className="h-[min(50vh,420px)] w-full rounded-none bg-muted/30"
                            aria-hidden
                          />
                        }
                      >
                        <div className="w-full min-w-0 bg-background">
                          <ResultPhotoView
                            key={`${p.index}-${viewMode}`}
                            photo={{ url: p.url, enhanced: p.enhanced!, index: p.index, analysis: p.analysis }}
                            viewMode={viewMode}
                            isLoading={isLoading}
                            eager={listIndex === 0}
                          />
                          <div className="flex items-center justify-center px-4 py-3">
                            <p className="text-xs tabular-nums text-muted-foreground">
                              {listIndex + 1} / {enhancedPhotos.length}
                            </p>
                          </div>
                        </div>
                      </LazyMount>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex shrink-0 flex-col border-t border-border bg-background">
                <div className="p-4">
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
                </div>
                <div className="flex flex-col gap-1.5 border-t border-border px-4 py-3">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Background:</span>{" "}
                    <span className="font-normal text-foreground/90">{locationLabel}</span>
                  </p>
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Light:</span>{" "}
                    <span className="font-normal text-foreground/90">{lightingLabel}</span>
                  </p>
                </div>
              </div>
            </div>
            {(canContinue || canSaveToGarage || !hideDownloadButton) ? (
            <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-background p-4">
              {(canSaveToGarage || !hideDownloadButton) ? (
                <div className="flex flex-col gap-2">
                  {!hideDownloadButton ? (
                    <div className="space-y-1">
                      <select
                        id="resize-preset-mobile"
                        value={resizePresetId}
                        onChange={(event) => setResizePresetId(event.target.value as ResizePresetId)}
                        aria-label="Download size preset"
                        className="h-10 w-full rounded-[12px] border border-border bg-background px-3 text-sm"
                      >
                        {RESIZE_PRESETS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-muted-foreground">
                        {RESIZE_PRESETS.find((preset) => preset.id === resizePresetId)?.description}
                      </p>
                    </div>
                  ) : null}
                  {canSaveToGarage && !hideDownloadButton ? (
                    <div className="grid grid-cols-2 gap-2">
                      <SaveToGarageButton compact onClick={() => setGarageOpen(true)} />
                      <SecondaryDownloadButton
                        onClick={() => onDownload(resizePresetId)}
                        downloading={downloading}
                        disabled={downloading || enhancedPhotos.length === 0}
                      />
                    </div>
                  ) : canSaveToGarage ? (
                    <SaveToGarageButton compact onClick={() => setGarageOpen(true)} />
                  ) : (
                    <SecondaryDownloadButton
                      onClick={() => onDownload(resizePresetId)}
                      downloading={downloading}
                      disabled={downloading || enhancedPhotos.length === 0}
                    />
                  )}
                </div>
              ) : null}
              {canContinue ? (
                <div className="flex flex-col gap-2">
                  {skipContinuePicker ? (
                    <button
                      type="button"
                      onClick={() => setContinueOpen(true)}
                      className="self-center text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Use original or both
                    </button>
                  ) : null}
                  <KeepEditingButton variant="primary" onClick={handleKeepEditing} />
                </div>
              ) : null}
            </div>
            ) : null}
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
                  <span className="font-semibold">Background:</span>{" "}
                  <span className="font-normal text-foreground/90">{locationLabel}</span>
                </p>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Light:</span>{" "}
                  <span className="font-normal text-foreground/90">{lightingLabel}</span>
                </p>
              </div>
            </div>
            {(!hideDownloadButton || canContinue || canSaveToGarage) ? (
              <div className="shrink-0 space-y-3 border-t border-border px-4 py-4">
                {canContinue ? (
                  <KeepEditingButton onClick={() => setContinueOpen(true)} />
                ) : null}
                {canSaveToGarage ? (
                  <SaveToGarageButton onClick={() => setGarageOpen(true)} />
                ) : null}
                {!hideDownloadButton && (
                  <>
                    <div className="space-y-2">
                      <select
                        id="resize-preset-desktop"
                        value={resizePresetId}
                        onChange={(event) => setResizePresetId(event.target.value as ResizePresetId)}
                        aria-label="Download size preset"
                        className="h-11 w-full rounded-[12px] border border-border bg-background px-3 text-sm"
                      >
                        {RESIZE_PRESETS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-muted-foreground">
                        {RESIZE_PRESETS.find((preset) => preset.id === resizePresetId)?.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDownload(resizePresetId)}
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
                  </>
                )}
              </div>
            ) : null}
          </aside>
        </div>
      )}
      {onContinueEdit ? (
        <ContinueEditSheet
          open={continueOpen}
          onOpenChange={setContinueOpen}
          photos={continuePhotos}
          defaultPhotoIndex={activeCarouselIndex}
          onConfirm={onContinueEdit}
        />
      ) : null}
      {canSaveToGarage ? (
        <SaveToGarageSheet
          open={garageOpen}
          onOpenChange={setGarageOpen}
          photos={enhancedPhotos.map((photo) => ({
            url: photo.url,
            enhanced: photo.enhanced,
            shotId: photo.shotId,
            analysis: photo.analysisPayload ?? photo.analysis,
            analysisPayload: photo.analysisPayload ?? photo.analysis,
            manualIdentity: photo.manualIdentity,
          }))}
          defaultPhotoIndex={activeCarouselIndex}
        />
      ) : null}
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
  const [originalLoaded, setOriginalLoaded] = useState(false);
  const isDesktop = useDesktopResultsMedia();
  const isOriginal = viewMode === "original";
  const imageLoading = eager ? "eager" : "lazy";
  const imageFetchPriority = eager ? "high" : "low";
  const previewWidth = isDesktop ? 1600 : 960;
  const previewQuality = 100;
  const originalDisplaySrc = getDisplayImageSrc(photo.url, previewWidth, previewQuality);
  const enhancedDisplaySrc = getDisplayImageSrc(photo.enhanced, previewWidth, previewQuality);
  const compareReady = originalLoaded && enhancedLoaded;

  useEffect(() => {
    let cancelled = false;
    setEnhancedLoaded(false);

    const img = new window.Image();
    const markLoaded = () => {
      if (!cancelled) setEnhancedLoaded(true);
    };
    img.onload = markLoaded;
    img.onerror = markLoaded;
    img.src = enhancedDisplaySrc;
    if (img.complete) markLoaded();

    return () => {
      cancelled = true;
    };
  }, [enhancedDisplaySrc]);

  useEffect(() => {
    let cancelled = false;
    setOriginalLoaded(false);

    const img = new window.Image();
    const markLoaded = () => {
      if (!cancelled) setOriginalLoaded(true);
    };
    img.onload = markLoaded;
    img.onerror = markLoaded;
    img.src = originalDisplaySrc;
    if (img.complete) markLoaded();

    return () => {
      cancelled = true;
    };
  }, [originalDisplaySrc]);

  return (
    <ResultsMediaFrame
      fitSrc={isOriginal ? originalDisplaySrc : enhancedDisplaySrc}
      maxHeightRatio={viewMode === "comparison" ? 0.72 : undefined}
    >
      {viewMode === "comparison" ? (
        <div className="relative h-full w-full md:min-h-0">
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
                imageFit="contain"
                unoptimized
              />
            </div>
          )}
          {!compareReady ? (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-muted/70">
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {isLoading ? "Finishing the last details…" : "Loading preview…"}
              </p>
            </div>
          ) : null}
        </div>
      ) : isOriginal ? (
        <ContainedMediaFrame
          src={originalDisplaySrc}
          alt="Before"
          loading={imageLoading}
          fetchPriority={imageFetchPriority}
          decoding="async"
        />
      ) : (
        <ContainedMediaFrame
          src={enhancedDisplaySrc}
          alt="After"
          loading={imageLoading}
          fetchPriority={imageFetchPriority}
          decoding="async"
        >
          {!enhancedLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/50">
              <Loader2 className="h-10 w-10 animate-spin text-white" />
              {isLoading ? (
                <p className="text-sm text-white/90">Finishing the last details</p>
              ) : (
                <p className="text-sm text-white/90">Loading…</p>
              )}
            </div>
          )}
        </ContainedMediaFrame>
      )}
    </ResultsMediaFrame>
  );
}
