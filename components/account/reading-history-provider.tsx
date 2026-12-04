'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAccount } from '@/components/account/account-provider';
import { allowsOptional, CONSENT_EVENT } from '@/lib/consent';
import type { ReadingEntry, ReadingHistory } from '@/lib/reading-history';

const GUEST_KEY = 'calum-reading-history';
const CHANGE_EVENT = 'calum-reading-change';
const EMPTY: ReadingHistory = {};

function readGuest(): string {
  try {
    return allowsOptional() ? (window.localStorage.getItem(GUEST_KEY) ?? '{}') : '{}';
  } catch {
    return '{}';
  }
}

function subscribeGuest(update: () => void): () => void {
  const consentChanged = (): void => {
    if (!allowsOptional()) {
      try {
        window.localStorage.removeItem(GUEST_KEY);
      } catch {
        // Device storage is disabled.
      }
    }
    update();
  };
  window.addEventListener(CONSENT_EVENT, consentChanged);
  window.addEventListener('storage', consentChanged);
  window.addEventListener(CHANGE_EVENT, update);
  return () => {
    window.removeEventListener(CONSENT_EVENT, consentChanged);
    window.removeEventListener('storage', consentChanged);
    window.removeEventListener(CHANGE_EVENT, update);
  };
}

function parseHistory(raw: string): ReadingHistory {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as ReadingHistory) : EMPTY;
  } catch {
    return EMPTY;
  }
}

interface ReadingContext {
  history: ReadingHistory;
  enabled: boolean;
  ready: boolean;
  record: (slug: string, progress: number) => void;
}

const Context = createContext<ReadingContext>({
  history: EMPTY,
  enabled: false,
  ready: false,
  record: () => undefined,
});
const useConsent = (): boolean => useSyncExternalStore(subscribeGuest, allowsOptional, () => false);

export function ReadingHistoryProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { email } = useAccount();
  const consent = useConsent();
  const guest = useSyncExternalStore(subscribeGuest, readGuest, () => '{}');
  const activeEmail = useRef<string | null | undefined>(undefined);
  const [account, setAccount] = useState<{ email: string; history: ReadingHistory }>();

  useEffect(() => {
    activeEmail.current = email;
    if (!email) return;
    const controller = new AbortController();
    void fetch('/api/reading-history', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { email: string; history: ReadingHistory };
        if (!controller.signal.aborted && data.email === email) {
          setAccount((previous) => {
            if (previous?.email !== email) return data;
            const history = { ...data.history };
            for (const [slug, entry] of Object.entries(previous.history)) {
              if ((history[slug]?.progress ?? 0) < entry.progress) history[slug] = entry;
            }
            return { email, history };
          });
        }
      })
      .catch(() => undefined);
    return () => {
      controller.abort();
    };
  }, [email]);

  const record = useCallback(
    (slug: string, progress: number): void => {
      if (email === undefined) return;
      if (!email) {
        if (!allowsOptional()) return;
        const history = parseHistory(readGuest());
        if ((history[slug]?.progress ?? 0) >= progress) return;
        try {
          window.localStorage.setItem(
            GUEST_KEY,
            JSON.stringify({ ...history, [slug]: { progress, updatedAt: Date.now() } }),
          );
          window.dispatchEvent(new Event(CHANGE_EVENT));
        } catch {
          // Browsing still works with storage disabled.
        }
        return;
      }

      // Preserve the originating account if another tab changes its session.
      const save = async (): Promise<void> => {
        const response = await fetch('/api/reading-history', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, slug, progress }),
          keepalive: true,
        });
        if (response.status >= 500) throw new Error('Reading history unavailable');
        if (!response.ok) return;
        const { entry } = (await response.json()) as { entry: ReadingEntry };
        if (activeEmail.current !== email) return;
        setAccount((previous) => {
          const history = previous?.email === email ? previous.history : EMPTY;
          if ((history[slug]?.progress ?? 0) >= entry.progress) return previous;
          return { email, history: { ...history, [slug]: entry } };
        });
      };
      void save().catch(() => save().catch(() => undefined));
    },
    [email],
  );

  const signedIn = Boolean(email);
  const accountHistory = account?.email === email ? account?.history : undefined;
  return (
    <Context.Provider
      value={{
        history: signedIn ? (accountHistory ?? EMPTY) : email === null && consent ? parseHistory(guest) : EMPTY,
        enabled: signedIn || (email === null && consent),
        ready: email === null || Boolean(accountHistory),
        record,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useReadingHistory(): ReadingContext {
  return useContext(Context);
}
