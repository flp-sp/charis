import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface BiblesRefreshValue {
  revision: number;
  refresh: () => void;
}

const BiblesRefreshContext = createContext<BiblesRefreshValue | null>(null);

export function BiblesRefreshProvider({ children }: { children: ReactNode }) {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    const handleFocus = () => setRevision((value) => value + 1);
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const value = useMemo(() => ({ revision, refresh }), [revision, refresh]);

  return (
    <BiblesRefreshContext.Provider value={value}>
      {children}
    </BiblesRefreshContext.Provider>
  );
}

export function useBiblesRefresh(): BiblesRefreshValue {
  const value = useContext(BiblesRefreshContext);
  if (!value) {
    throw new Error(
      "useBiblesRefresh deve ser usado dentro de BiblesRefreshProvider",
    );
  }
  return value;
}
