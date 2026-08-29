export type PhotosInitialCar = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
};

export type PhotosInitialQuota = {
  planKey?: string;
  planName?: string;
  maxPhotos?: number;
  carCount?: number;
  photoCount?: number;
};

export type PhotosInitialHistorySet = {
  id: string;
  title: string | null;
  enhanced_photos?: Array<{ index: number; url: string }>;
  enhanced_urls?: string[] | null;
  created_at: string;
};

export type PhotosInitialFolderPhoto = {
  id: string;
  url: string;
};

export function toFolderGridPhotos(
  photos: Array<{
    id?: string;
    url?: string | null;
    original_url?: string | null;
    enhanced_url?: string | null;
  }>
): PhotosInitialFolderPhoto[] {
  return photos.flatMap((photo) => {
    const id = typeof photo.id === "string" ? photo.id : "";
    const url = (photo.url || photo.enhanced_url || photo.original_url || "").trim();
    return id ? [{ id, url }] : [];
  });
}

export type PhotosInitialData =
  | {
      kind: "garage";
      cars: PhotosInitialCar[];
      quota: PhotosInitialQuota;
      error?: string | null;
    }
  | {
      kind: "history";
      sets: PhotosInitialHistorySet[];
      error?: string | null;
    }
  | {
      kind: "folder";
      folderId: string;
      title: string | null;
      photos: PhotosInitialFolderPhoto[];
      coverPhotoId: string | null;
      error?: string | null;
    };
