'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import {
  AUDIENCE_COOKIE,
  AUDIENCE_COOKIE_MAX_AGE,
  AUDIENCE_STORAGE_KEY,
  isAudience,
  type Audience,
} from '@/lib/audience';

/**
 * `undefined` = not hydrated yet (server render), `null` = visitor hasn't
 * chosen, otherwise the chosen audience.
 */
export type AudienceState = Audience | null | undefined;

interface AudienceContextValue {
  audience: AudienceState;
  setAudience: (next: Audience | null) => void;
}

const AudienceContext = createContext<AudienceContextValue>({
  audience: undefined,
  setAudience: () => undefined,
});

const AUDIENCE_EVENT = 'calum-audience-change';

function readStored(): Audience | null {
  const match = new RegExp(`(?:^|; )${AUDIENCE_COOKIE}=([^;]+)`).exec(
    document.cookie,
  );
  const value = match?.[1];
  return isAudience(value) ? value : null;
}

function writeStored(next: Audience | null): void {
  document.cookie = next
    ? `${AUDIENCE_COOKIE}=${next};path=/;max-age=${String(AUDIENCE_COOKIE_MAX_AGE)};samesite=lax`
    : `${AUDIENCE_COOKIE}=;path=/;max-age=0;samesite=lax`;
  try {
    window.localStorage.removeItem(AUDIENCE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(AUDIENCE_EVENT, callback);
  window.addEventListener('focus', callback);
  return () => {
    window.removeEventListener(AUDIENCE_EVENT, callback);
    window.removeEventListener('focus', callback);
  };
}

export function AudienceProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const audience = useSyncExternalStore<AudienceState>(
    subscribe,
    readStored,
    () => undefined,
  );

  useEffect(() => {
    if (audience === undefined) return;
    if (audience) {
      document.documentElement.dataset.audience = audience;
    } else {
      delete document.documentElement.dataset.audience;
    }
  }, [audience]);

  const setAudience = useCallback((next: Audience | null): void => {
    writeStored(next);
    if (next) {
      document.documentElement.dataset.audience = next;
    } else {
      delete document.documentElement.dataset.audience;
    }
    window.dispatchEvent(new Event(AUDIENCE_EVENT));
  }, []);

  return (
    <AudienceContext.Provider value={{ audience, setAudience }}>
      {children}
    </AudienceContext.Provider>
  );
}

export function useAudience(): AudienceContextValue {
  return useContext(AudienceContext);
}

/**
 * Landing straight on a path's page (e.g. a shared /work link) counts as
 * choosing it — but only if the visitor hasn't chosen yet, and only once,
 * so "show the welcome again" isn't undone on the way out.
 */
export function ClaimAudience({ audience: claim }: { audience: Audience }): null {
  const { audience, setAudience } = useAudience();
  const decided = useRef(false);

  useEffect(() => {
    if (decided.current || audience === undefined) return;
    decided.current = true;
    if (audience === null) setAudience(claim);
  }, [audience, claim, setAudience]);

  return null;
}
