import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

interface PageMetaOverrides {
  title?: string;
  subtitle?: string;
  wide?: boolean;
}

interface PageMetaContextValue {
  overrides: PageMetaOverrides;
  setPageMeta: (meta: PageMetaOverrides) => void;
  clearPageMeta: () => void;
}

const PageMetaContext = createContext<PageMetaContextValue | null>(null);

export function PageMetaProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<PageMetaOverrides>({});

  const value = useMemo(
    () => ({
      overrides,
      setPageMeta: (meta: PageMetaOverrides) => setOverrides((prev) => ({ ...prev, ...meta })),
      clearPageMeta: () => setOverrides({}),
    }),
    [overrides]
  );

  return <PageMetaContext.Provider value={value}>{children}</PageMetaContext.Provider>;
}

export function usePageMeta() {
  const ctx = useContext(PageMetaContext);
  if (!ctx) {
    throw new Error('usePageMeta must be used within PageMetaProvider');
  }
  return ctx;
}

/** Set header title/subtitle while this page is mounted. */
export function usePageHeader(meta: PageMetaOverrides) {
  const { setPageMeta, clearPageMeta } = usePageMeta();
  const { title, subtitle, wide } = meta;

  useEffect(() => {
    setPageMeta({ title, subtitle, wide });
    return () => clearPageMeta();
  }, [title, subtitle, wide, setPageMeta, clearPageMeta]);
}
