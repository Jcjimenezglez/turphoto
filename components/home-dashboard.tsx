"use client";

export function HomeDashboard({ onAddPhotos }: { onAddPhotos: () => void }) {
  return (
    <button
      type="button"
      onClick={onAddPhotos}
      className="flex flex-1 min-h-0 w-full flex-col items-center justify-center px-6 touch-manipulation active:scale-[0.98] transition-transform"
      aria-label="Add photos"
    >
      <p className="text-center text-lg font-medium text-foreground/90 max-w-sm leading-relaxed">
        Professional car photos for Turo. Upload your shots, pick a background, enhance with AI, and export—no photographer needed.
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Tap anywhere to add photos (up to 15)
      </p>
    </button>
  );
}
