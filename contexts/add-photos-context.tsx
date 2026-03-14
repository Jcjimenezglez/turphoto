"use client";

import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type AddPhotosTrigger = (() => void) | null;
type FileHandler = ((files: File[]) => void) | null;
export type DraftOrigin = "home" | "history" | "unknown";
export type DraftStage = "idle" | "editing" | "uploading" | "processing" | "results";
type PendingSelection = { files: File[]; origin: DraftOrigin } | null;

// Keep selected files alive even if the provider remounts during route changes.
let pendingSelectionStore: PendingSelection = null;
let draftOriginStore: DraftOrigin = "unknown";
let draftStageStore: DraftStage = "idle";

const AddPhotosContext = createContext<{
  invokeAddPhotos: () => void;
  registerTrigger: (fn: AddPhotosTrigger) => void;
  registerFileHandler: (fn: FileHandler) => void;
  draftOrigin: DraftOrigin;
  draftStage: DraftStage;
  setDraftOrigin: (origin: DraftOrigin) => void;
  setDraftStage: (stage: DraftStage) => void;
  clearDraft: () => void;
  peekPendingSelection: () => PendingSelection;
  consumePendingSelection: () => PendingSelection;
  handleFilesSelected: (files: File[], origin?: DraftOrigin) => boolean;
} | null>(null);

export function AddPhotosProvider({ children }: { children: ReactNode }) {
  const triggerRef = useRef<AddPhotosTrigger>(null);
  const fileHandlerRef = useRef<FileHandler>(null);
  const pendingSelectionRef = useRef<PendingSelection>(pendingSelectionStore);
  const [draftOrigin, setDraftOriginState] = useState<DraftOrigin>(draftOriginStore);
  const [draftStage, setDraftStageState] = useState<DraftStage>(draftStageStore);

  const registerTrigger = useCallback((fn: AddPhotosTrigger) => {
    triggerRef.current = fn;
  }, []);

  const registerFileHandler = useCallback((fn: FileHandler) => {
    fileHandlerRef.current = fn;
  }, []);

  const invokeAddPhotos = useCallback(() => {
    triggerRef.current?.();
  }, []);

  const setDraftOrigin = useCallback((origin: DraftOrigin) => {
    draftOriginStore = origin;
    setDraftOriginState(origin);
  }, []);

  const setDraftStage = useCallback((stage: DraftStage) => {
    draftStageStore = stage;
    setDraftStageState(stage);
  }, []);

  const clearDraft = useCallback(() => {
    pendingSelectionRef.current = null;
    pendingSelectionStore = null;
    draftOriginStore = "unknown";
    draftStageStore = "idle";
    setDraftOriginState("unknown");
    setDraftStageState("idle");
  }, []);

  const peekPendingSelection = useCallback(() => {
    return pendingSelectionRef.current ?? pendingSelectionStore;
  }, []);

  const consumePendingSelection = useCallback(() => {
    const selection = pendingSelectionRef.current ?? pendingSelectionStore;
    pendingSelectionRef.current = null;
    pendingSelectionStore = null;
    return selection;
  }, []);

  const handleFilesSelected = useCallback((files: File[], origin: DraftOrigin = "unknown") => {
    setDraftOrigin(origin);
    setDraftStage("editing");
    if (fileHandlerRef.current) {
      fileHandlerRef.current(files);
      return true;
    }
    const selection = { files, origin };
    pendingSelectionRef.current = selection;
    pendingSelectionStore = selection;
    return false;
  }, [setDraftOrigin, setDraftStage]);

  const value = useMemo(
    () => ({
      invokeAddPhotos,
      registerTrigger,
      registerFileHandler,
      draftOrigin,
      draftStage,
      setDraftOrigin,
      setDraftStage,
      clearDraft,
      peekPendingSelection,
      consumePendingSelection,
      handleFilesSelected,
    }),
    [
      invokeAddPhotos,
      registerTrigger,
      registerFileHandler,
      draftOrigin,
      draftStage,
      setDraftOrigin,
      setDraftStage,
      clearDraft,
      peekPendingSelection,
      consumePendingSelection,
      handleFilesSelected,
    ]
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
