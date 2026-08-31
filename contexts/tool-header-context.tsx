"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { ResizePresetId } from "@/lib/resize-presets";

export type ToolHeaderState =
  | { type: "default" }
  | {
      type: "edition";
      onEditTitle?: () => void;
      editTitleDisabled?: boolean;
      onImprove?: () => void;
      improveDisabled?: boolean;
      improveLabel?: string | null;
      title?: string | null;
    }
  | {
      type: "loading";
      title?: string | null;
    }
  | {
      type: "results";
      onShare?: () => void;
      onDownload?: (resizePresetId?: ResizePresetId) => void;
      downloadDisabled?: boolean;
      onEditTitle?: () => void;
      editTitleDisabled?: boolean;
      title?: string | null;
    };

const ToolHeaderContext = createContext<{
  headerState: ToolHeaderState;
  setHeaderState: (state: ToolHeaderState) => void;
} | null>(null);

export function ToolHeaderProvider({ children }: { children: ReactNode }) {
  const [headerState, setHeaderState] = useState<ToolHeaderState>({
    type: "default",
  });
  return (
    <ToolHeaderContext.Provider value={{ headerState, setHeaderState }}>
      {children}
    </ToolHeaderContext.Provider>
  );
}

export function useToolHeader() {
  const ctx = useContext(ToolHeaderContext);
  return ctx;
}
