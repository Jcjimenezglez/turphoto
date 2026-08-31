import { isPhotoSetId } from "@/lib/photo-set-resume";

export function newPhotoSetId() {
  return crypto.randomUUID();
}

export async function createDraftPhotoSet(id: string = newPhotoSetId()) {
  const body: { original_urls: string[]; title: string; status: string; id?: string } = {
    original_urls: [],
    title: "Untitled",
    status: "draft",
  };
  if (isPhotoSetId(id)) body.id = id.trim();

  const res = await fetch("/api/photo-sets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; set?: { id?: string } };
  if (!res.ok || !data.set?.id) {
    throw new Error(data.error || "Failed to start session");
  }
  return data.set.id;
}
