import { NextResponse } from "next/server";
import {
  garageIdentityFromPhotos,
  garagePhotosToSave,
  normalizeListingUrl,
} from "@/lib/garage";
import { savePhotosToGarage } from "@/lib/garage-persist";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_garage_save");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const body = (await req.json().catch(() => null)) as {
      carId?: unknown;
      listingUrl?: unknown;
      keepOriginal?: unknown;
      keepEnhanced?: unknown;
      title?: unknown;
      make?: unknown;
      model?: unknown;
      year?: unknown;
      photos?: unknown;
    } | null;

    const photosIn = Array.isArray(body?.photos) ? body.photos : [];
    const parsedPhotos = photosIn
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;
        const photo = entry as {
          originalUrl?: unknown;
          enhancedUrl?: unknown;
          shotId?: unknown;
          analysis?: unknown;
        };
        return {
          originalUrl: typeof photo.originalUrl === "string" ? photo.originalUrl : null,
          enhancedUrl: typeof photo.enhancedUrl === "string" ? photo.enhancedUrl : null,
          shotId: typeof photo.shotId === "string" ? photo.shotId : null,
          analysis: photo.analysis,
        };
      })
      .filter((photo): photo is NonNullable<typeof photo> => Boolean(photo));

    const keepOriginal = body?.keepOriginal === true;
    const keepEnhanced = body?.keepEnhanced !== false;
    const photos = garagePhotosToSave(parsedPhotos, { keepOriginal, keepEnhanced });
    if (!photos.length) {
      return NextResponse.json(
        { error: "Pick at least one photo to keep in Garage.", requestId },
        { status: 400 }
      );
    }

    let listingUrl: string | null = null;
    if (typeof body?.listingUrl === "string" && body.listingUrl.trim()) {
      listingUrl = normalizeListingUrl(body.listingUrl);
      if (!listingUrl) {
        return NextResponse.json(
          { error: "Enter a valid listing URL, or leave it blank.", requestId },
          { status: 400 }
        );
      }
    }

    const fromPhotos = garageIdentityFromPhotos(
      parsedPhotos.map((photo) => ({ analysis: photo.analysis }))
    );
    const identity = {
      title:
        (typeof body?.title === "string" && body.title.trim()) || fromPhotos.title,
      make:
        (typeof body?.make === "string" && body.make.trim()) || fromPhotos.make,
      model:
        (typeof body?.model === "string" && body.model.trim()) || fromPhotos.model,
      year:
        typeof body?.year === "number" && Number.isFinite(body.year)
          ? Math.round(body.year)
          : fromPhotos.year,
    };
    const carId = typeof body?.carId === "string" && body.carId.trim() ? body.carId.trim() : null;

    logToolEvent("api/garage/save", "save_started", {
      requestId,
      userId: access.userId,
      carId,
      photoCount: photos.length,
      keepOriginal,
      keepEnhanced,
    });

    const result = await savePhotosToGarage({
      userId: access.userId,
      carId,
      identity,
      listingUrl,
      photos,
    });

    return NextResponse.json({
      ...result,
      requestId,
    });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage/save",
      requestId,
      error: err,
      fallbackMessage: "Failed to save to Garage",
    });
  }
}
