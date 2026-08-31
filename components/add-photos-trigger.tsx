"use client";

import { useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { createDraftPhotoSet, newPhotoSetId } from "@/lib/create-draft-session";
import { rememberEditReturnPath } from "@/lib/edit-return";
import { ACTIVE_CREATE_SET_COOKIE, writeActiveCreateSetCookie } from "@/lib/photo-set-resume";
import { sessionPath } from "@/lib/session-url";

/**
 * Global add-photos trigger. Always mounted in the tool layout so the + button
 * works from any page without requiring navigation first.
 */
export function AddPhotosTrigger() {
  const router = useRouter();
  const pathname = usePathname();
  const addPhotos = useAddPhotos();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!addPhotos) return;
    const trigger = () => inputRef.current?.click();
    addPhotos.registerTrigger(trigger);
    return () => addPhotos.registerTrigger(null);
  }, [addPhotos]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    const fileList = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileList.length === 0) return;
    const origin = pathname?.startsWith("/garage") ? "garage" : "home";
    rememberEditReturnPath(pathname);
    try {
      localStorage.removeItem(ACTIVE_CREATE_SET_COOKIE);
    } catch {
      // ignore
    }
    writeActiveCreateSetCookie(null);
    addPhotos?.handleFilesSelected(fileList, origin, { newSession: true });
    const id = newPhotoSetId();
    router.push(sessionPath(id));
    void createDraftPhotoSet(id).catch(() => {
      // Stay on /c/[id]; persist will create the row if this insert is still in flight.
    });
    setTimeout(() => {
      (e.target as HTMLInputElement).value = "";
    }, 100);
  };

  return (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
      multiple
      className="sr-only"
      tabIndex={-1}
      aria-label="Select photos to add"
      onChange={handleChange}
    />
  );
}
