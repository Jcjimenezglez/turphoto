"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type ToolHeaderState =
  | { type: "default" }
  | {
      type: "edition";
      onClose: () => void;
      onEditTitle?: () => void;
      editTitleDisabled?: boolean;
      onAdd?: () => void;
      showAdd?: boolean;
      addDisabled?: boolean;
      onShare?: () => void;
      onDownload?: () => void;
      downloadDisabled?: boolean;
      title?: string | null;
    }
  | {
      type: "loading";
      onStop: () => void;
      onClose: () => void;
      onShare?: () => void;
      onDownload?: () => void;
      downloadDisabled?: boolean;
      title?: string | null;
    }
  | {
      type: "results";
      onClose: () => void;
      onShare?: () => void;
      onDownload?: () => void;
      downloadDisabled?: boolean;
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
