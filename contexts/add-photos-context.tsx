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
import type { ContinueEditInput } from "@/lib/continue-edit";

type AddPhotosTrigger = (() => void) | null;
type FileHandler = ((files: File[]) => void) | null;
export type DraftOrigin = "home" | "history" | "garage" | "unknown";
export type DraftStage = "idle" | "editing" | "uploading" | "processing" | "results";
type PendingSelection = { files: File[]; origin: DraftOrigin } | null;

// Keep selected files alive even if the provider remounts during route changes.
let pendingSelectionStore: PendingSelection = null;
let pendingContinueEditStore: ContinueEditInput[] | null = null;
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
  queueContinueEdit: (inputs: ContinueEditInput[], origin?: DraftOrigin) => void;
  peekPendingContinueEdit: () => ContinueEditInput[] | null;
  consumePendingContinueEdit: () => ContinueEditInput[] | null;
  handleFilesSelected: (files: File[], origin?: DraftOrigin, options?: { newSession?: boolean }) => boolean;
} | null>(null);

export function AddPhotosProvider({ children }: { children: ReactNode }) {
  const triggerRef = useRef<AddPhotosTrigger>(null);
  const fileHandlerRef = useRef<FileHandler>(null);
  const pendingSelectionRef = useRef<PendingSelection>(pendingSelectionStore);
  const pendingContinueEditRef = useRef<ContinueEditInput[] | null>(pendingContinueEditStore);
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
    pendingContinueEditRef.current = null;
    pendingContinueEditStore = null;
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

  const queueContinueEdit = useCallback((inputs: ContinueEditInput[], origin: DraftOrigin = "unknown") => {
    const next = inputs.filter((input) => typeof input.url === "string" && input.url.trim().length > 0);
    pendingContinueEditRef.current = next.length ? next : null;
    pendingContinueEditStore = pendingContinueEditRef.current;
    setDraftOrigin(origin);
    setDraftStage("editing");
  }, [setDraftOrigin, setDraftStage]);

  const peekPendingContinueEdit = useCallback(() => {
    return pendingContinueEditRef.current ?? pendingContinueEditStore;
  }, []);

  const consumePendingContinueEdit = useCallback(() => {
    const pending = pendingContinueEditRef.current ?? pendingContinueEditStore;
    pendingContinueEditRef.current = null;
    pendingContinueEditStore = null;
    return pending;
  }, []);

  const handleFilesSelected = useCallback(
    (files: File[], origin: DraftOrigin = "unknown", options?: { newSession?: boolean }) => {
      setDraftOrigin(origin);
      setDraftStage("editing");
      if (!options?.newSession && fileHandlerRef.current) {
        fileHandlerRef.current(files);
        return true;
      }
      const selection = { files, origin };
      pendingSelectionRef.current = selection;
      pendingSelectionStore = selection;
      return false;
    },
    [setDraftOrigin, setDraftStage]
  );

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
      queueContinueEdit,
      peekPendingContinueEdit,
      consumePendingContinueEdit,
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
      queueContinueEdit,
      peekPendingContinueEdit,
      consumePendingContinueEdit,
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
