import { NextResponse } from "next/server";
import { normalizeListingUrl } from "@/lib/garage";
import { deleteGarageCar, getGarageCar, getGarageCarForClerkUser, updateGarageCar } from "@/lib/garage-persist";
import { toFolderGridPhotos } from "@/lib/photos-initial";
import { requireToolApiAccess } from "@/lib/tool-access";
import { loadToolApiWithClerkRead } from "@/lib/tool-overlapped-read";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_garage_car");
  try {
    const { id } = await params;
    const result = await loadToolApiWithClerkRead((clerkUserId) =>
      getGarageCarForClerkUser(clerkUserId, id)
    );
    if (result instanceof NextResponse) return result;
    const { access, data: clerkDetail } = result;
    logToolEvent("api/garage/[id]:get", "request_started", {
      requestId,
      userId: access.userId,
      carId: id,
    });
    if (clerkDetail) {
      if (!clerkDetail.car) {
        return NextResponse.json({ error: "Car not found", requestId }, { status: 404 });
      }
      return NextResponse.json({
        car: clerkDetail.car,
        photos: toFolderGridPhotos(clerkDetail.photos),
        requestId,
      });
    }
    const detail = await getGarageCar(access.userId, id, { fields: "grid" });
    if (!detail) {
      return NextResponse.json({ error: "Car not found", requestId }, { status: 404 });
    }
    return NextResponse.json({
      ...detail,
      photos: toFolderGridPhotos(detail.photos),
      requestId,
    });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage/[id]:get",
      requestId,
      error: err,
      fallbackMessage: "Failed to load car",
    });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_garage_car_patch");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const { id } = await params;
    const body = (await req.json().catch(() => null)) as {
      title?: unknown;
      listingUrl?: unknown;
      coverPhotoId?: unknown;
    } | null;

    const patch: { title?: string; listingUrl?: string | null; coverPhotoId?: string | null } = {};
    if (typeof body?.title === "string") patch.title = body.title;
    if (body && "coverPhotoId" in body) {
      if (body.coverPhotoId === null || body.coverPhotoId === "") {
        patch.coverPhotoId = null;
      } else if (typeof body.coverPhotoId === "string") {
        patch.coverPhotoId = body.coverPhotoId;
      } else {
        return NextResponse.json({ error: "Cover photo is invalid.", requestId }, { status: 400 });
      }
    }
    if (body && "listingUrl" in body) {
      if (body.listingUrl === null || body.listingUrl === "") {
        patch.listingUrl = null;
      } else if (typeof body.listingUrl === "string") {
        const listingUrl = normalizeListingUrl(body.listingUrl);
        if (!listingUrl) {
          return NextResponse.json(
            { error: "Enter a valid listing URL, or leave it blank.", requestId },
            { status: 400 }
          );
        }
        patch.listingUrl = listingUrl;
      }
    }

    const car = await updateGarageCar(access.userId, id, patch);
    if (!car) {
      return NextResponse.json({ error: "Car not found", requestId }, { status: 404 });
    }
    return NextResponse.json({ car, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage/[id]:patch",
      requestId,
      error: err,
      fallbackMessage: "Failed to update car",
    });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_garage_car_delete");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const { id } = await params;
    const existing = await getGarageCar(access.userId, id, { fields: "grid" });
    if (!existing) {
      return NextResponse.json({ error: "Car not found", requestId }, { status: 404 });
    }
    await deleteGarageCar(access.userId, id);
    return NextResponse.json({ ok: true, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage/[id]:delete",
      requestId,
      error: err,
      fallbackMessage: "Failed to delete car",
    });
  }
}
