'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from 'react';

export type DemoVariant = 'midnight' | 'paper';

interface VariantContextValue {
  variant: DemoVariant;
  setVariant: (next: DemoVariant) => void;
  toggleVariant: () => void;
}

const VariantContext = createContext<VariantContextValue>({
  variant: 'midnight',
  setVariant: () => undefined,
  toggleVariant: () => undefined,
});

const STORAGE_KEY = 'calum-demo-variant';
const VARIANT_EVENT = 'calum-variant-change';

function parseQueryVariant(search: string): DemoVariant | null {
  const params = new URLSearchParams(search);
  const v = params.get('v');
  if (v === '1' || v === 'midnight') return 'midnight';
  if (v === '2' || v === 'paper') return 'paper';
  return null;
}

function getClientSnapshot(): DemoVariant {
  if (typeof window === 'undefined') return 'midnight';
  const fromQuery = parseQueryVariant(window.location.search);
  if (fromQuery) return fromQuery;
  const fromStorage = window.localStorage.getItem(STORAGE_KEY);
  if (fromStorage === 'paper' || fromStorage === 'midnight') {
    return fromStorage;
  }
  return 'midnight';
}

function getServerSnapshot(): DemoVariant {
  return 'midnight';
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }
  window.addEventListener(VARIANT_EVENT, callback);
  window.addEventListener('popstate', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(VARIANT_EVENT, callback);
    window.removeEventListener('popstate', callback);
    window.removeEventListener('storage', callback);
  };
}

export function VariantProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const variant = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.variant = variant;
    // Match the phone's browser bar to the page.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', variant === 'paper' ? '#f5efe4' : '#12110f');
  }, [variant]);

  const setVariant = useCallback((next: DemoVariant): void => {
    window.localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.dataset.variant = next;

    const url = new URL(window.location.href);
    url.searchParams.set('v', next === 'midnight' ? '1' : '2');
    window.history.replaceState({}, '', url.toString());

    window.dispatchEvent(new Event(VARIANT_EVENT));
  }, []);

  const toggleVariant = useCallback((): void => {
    setVariant(variant === 'midnight' ? 'paper' : 'midnight');
  }, [variant, setVariant]);

  return (
    <VariantContext.Provider value={{ variant, setVariant, toggleVariant }}>
      {children}
    </VariantContext.Provider>
  );
}

export function useVariant(): VariantContextValue {
  return useContext(VariantContext);
}
