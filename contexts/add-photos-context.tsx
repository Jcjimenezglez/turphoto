"use client";

import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

type AddPhotosTrigger = (() => void) | null;

const AddPhotosContext = createContext<{
  invokeAddPhotos: () => void;
  registerTrigger: (fn: AddPhotosTrigger) => void;
} | null>(null);

export function AddPhotosProvider({ children }: { children: ReactNode }) {
  const triggerRef = useRef<AddPhotosTrigger>(null);
  const registerTrigger = useCallback((fn: AddPhotosTrigger) => {
    triggerRef.current = fn;
  }, []);
  const invokeAddPhotos = useCallback(() => {
    triggerRef.current?.();
  }, []);
  const value = useMemo(
    () => ({ invokeAddPhotos, registerTrigger }),
    [invokeAddPhotos, registerTrigger]
  );
  return (
    <AddPhotosContext.Provider value={value}>
      {children}
    </AddPhotosContext.Provider>
  );
}

export function useAddPhotos() {
  const ctx = useContext(AddPhotosContext);
  return ctx;
}
