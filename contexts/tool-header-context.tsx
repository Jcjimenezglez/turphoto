"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export type ToolHeaderState =
  | { type: "default" }
  | { type: "edition"; onClose: () => void }
  | { type: "loading"; onStop: () => void }
  | { type: "results"; onClose: () => void; onShare: () => void };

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
