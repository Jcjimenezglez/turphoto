"use client";

import { useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAddPhotos } from "@/contexts/add-photos-context";

/**
 * Global add-photos trigger. Always mounted in the tool layout so the + button
 * works from any page (Dashboard, History, etc.) without requiring navigation first.
 */
export function AddPhotosTrigger() {
  const router = useRouter();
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
    const handled = addPhotos?.handleFilesSelected(fileList);
    if (!handled) router.push("/home?edit=1");
    setTimeout(() => { (e.target as HTMLInputElement).value = ""; }, 100);
  };

  return (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
      multiple
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={handleChange}
    />
  );
}
