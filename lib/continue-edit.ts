export type ContinueEditManualIdentity = {
  make: string;
  model: string;
  year?: number | null;
  color?: string | null;
  interiorColor?: string | null;
};

export type ContinueEditSourcePhoto = {
  originalUrl: string;
  enhancedUrl: string;
  shotId?: string | null;
  analysis?: unknown;
  manualIdentity?: ContinueEditManualIdentity | null;
  width?: number | null;
  height?: number | null;
};

export type ContinueEditInput = {
  url: string;
  from: "original" | "enhanced";
  shotId?: string;
  analysis?: unknown;
  manualIdentity?: ContinueEditManualIdentity | null;
  width?: number;
  height?: number;
};

export type ContinueEditSelection = {
  includeOriginal: boolean;
  includeEnhanced: boolean;
};

export function defaultContinueEditSelection(): ContinueEditSelection {
  return { includeOriginal: false, includeEnhanced: true };
}

/** Next-edit pixels: generated result, falling back to the upload. */
export function resolveNextEditImageUrl(photo: {
  originalUrl?: string | null;
  enhancedUrl?: string | null;
}): string {
  return trimUrl(photo.enhancedUrl) || trimUrl(photo.originalUrl);
}

function trimUrl(value: string | null | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function listContinueEditPhotosFromGarage(
  photos: Array<{
    originalUrl?: string | null;
    enhancedUrl?: string | null;
    shotId?: string | null;
    analysis?: unknown;
    manualIdentity?: ContinueEditManualIdentity | null;
    width?: number | null;
    height?: number | null;
  }>
): ContinueEditSourcePhoto[] {
  return listContinueEditPhotos(
    photos.map((photo) => {
      const originalUrl = trimUrl(photo.originalUrl);
      const enhancedUrl = trimUrl(photo.enhancedUrl);
      const url = originalUrl || enhancedUrl;
      const enhanced = enhancedUrl || originalUrl;
      return {
        url,
        enhanced,
        shotId: photo.shotId,
        analysis: photo.analysis,
        manualIdentity: photo.manualIdentity,
        width: photo.width,
        height: photo.height,
      };
    })
  );
}

export function listContinueEditPhotos(
  photos: Array<{
    url?: string | null;
    enhanced?: string | null;
    shotId?: string | null;
    analysis?: unknown;
    manualIdentity?: ContinueEditManualIdentity | null;
    width?: number | null;
    height?: number | null;
  }>
): ContinueEditSourcePhoto[] {
  const listed: ContinueEditSourcePhoto[] = [];
  for (const photo of photos) {
    const originalUrl = trimUrl(photo.url);
    const enhancedUrl = trimUrl(photo.enhanced);
    if (!originalUrl || !enhancedUrl) continue;
    listed.push({
      originalUrl,
      enhancedUrl,
      shotId: photo.shotId ?? null,
      analysis: photo.analysis,
      manualIdentity: photo.manualIdentity ?? null,
      width: photo.width ?? null,
      height: photo.height ?? null,
    });
  }
  return listed;
}

function toInput(
  photo: ContinueEditSourcePhoto,
  from: "original" | "enhanced",
  url: string
): ContinueEditInput {
  return {
    url,
    from,
    shotId: photo.shotId?.trim() || undefined,
    analysis: photo.analysis,
    manualIdentity: photo.manualIdentity ?? null,
    width: typeof photo.width === "number" && photo.width > 0 ? photo.width : undefined,
    height: typeof photo.height === "number" && photo.height > 0 ? photo.height : undefined,
  };
}

export function buildContinueEditInputs(
  photo: ContinueEditSourcePhoto | null | undefined,
  selection: ContinueEditSelection
): ContinueEditInput[] {
  if (!photo) return [];
  const inputs: ContinueEditInput[] = [];
  const originalUrl = trimUrl(photo.originalUrl);
  const enhancedUrl = trimUrl(photo.enhancedUrl);

  if (selection.includeOriginal && originalUrl) {
    inputs.push(toInput(photo, "original", originalUrl));
  }
  if (selection.includeEnhanced && enhancedUrl) {
    if (!inputs.some((input) => input.url === enhancedUrl)) {
      inputs.push(toInput(photo, "enhanced", enhancedUrl));
    }
  }
  return inputs;
}
