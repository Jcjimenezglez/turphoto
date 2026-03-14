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
type FileHandler = ((files: File[]) => void) | null;

// Keep selected files alive even if the provider remounts during route changes.
let pendingFilesStore: File[] | null = null;

const AddPhotosContext = createContext<{
  invokeAddPhotos: () => void;
  registerTrigger: (fn: AddPhotosTrigger) => void;
  registerFileHandler: (fn: FileHandler) => void;
  setPendingFiles: (files: File[]) => void;
  consumePendingFiles: () => File[] | null;
  handleFilesSelected: (files: File[]) => boolean;
} | null>(null);

export function AddPhotosProvider({ children }: { children: ReactNode }) {
  const triggerRef = useRef<AddPhotosTrigger>(null);
  const fileHandlerRef = useRef<FileHandler>(null);
  const pendingFilesRef = useRef<File[] | null>(null);

  const registerTrigger = useCallback((fn: AddPhotosTrigger) => {
    triggerRef.current = fn;
  }, []);

  const registerFileHandler = useCallback((fn: FileHandler) => {
    fileHandlerRef.current = fn;
  }, []);

  const invokeAddPhotos = useCallback(() => {
    triggerRef.current?.();
  }, []);

  const setPendingFiles = useCallback((files: File[]) => {
    pendingFilesRef.current = files;
    pendingFilesStore = files;
  }, []);

  const consumePendingFiles = useCallback(() => {
    const files = pendingFilesRef.current ?? pendingFilesStore;
    pendingFilesRef.current = null;
    pendingFilesStore = null;
    return files;
  }, []);

  const handleFilesSelected = useCallback((files: File[]) => {
    if (fileHandlerRef.current) {
      fileHandlerRef.current(files);
      return true;
    }
    pendingFilesRef.current = files;
    pendingFilesStore = files;
    return false;
  }, []);

  const value = useMemo(
    () => ({
      invokeAddPhotos,
      registerTrigger,
      registerFileHandler,
      setPendingFiles,
      consumePendingFiles,
      handleFilesSelected,
    }),
    [invokeAddPhotos, registerTrigger, registerFileHandler, setPendingFiles, consumePendingFiles, handleFilesSelected]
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
