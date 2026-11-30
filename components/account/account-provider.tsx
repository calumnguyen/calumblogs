'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { SignInDialog } from './sign-in-dialog';

export interface SavedPost {
  slug: string;
  title: string;
  savedAt: number;
}

interface PostRef {
  slug: string;
  title: string;
}

interface AccountContextValue {
  /** undefined while loading, null when signed out. */
  email: string | null | undefined;
  saved: SavedPost[];
  isSaved: (slug: string) => boolean;
  toggleSave: (post: PostRef) => void;
  openSignIn: (reason?: string) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<string | null>;
  notify: (message: string) => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

const PENDING_SAVE_KEY = 'calum-pending-save';
const savedKey = (email: string): string => `calum-saved:${email}`;

const SAVED_EVENT = 'calum-saved-change';
/** Written on sign-in/out so other open tabs follow along immediately. */
const AUTH_PING_KEY = 'calum-auth-ping';

function pingOtherTabs(): void {
  try {
    window.localStorage.setItem(AUTH_PING_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

const SIGNIN_FLAGS: Record<string, string> = {
  expired: 'That link expired. Ask for a new key.',
  used: 'That link was already used. Ask for a new key.',
  stale: 'A newer key was sent — use the latest email.',
};

function subscribeSaved(callback: () => void): () => void {
  window.addEventListener('storage', callback);
  window.addEventListener(SAVED_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(SAVED_EVENT, callback);
  };
}

function readSavedRaw(email: string): string {
  try {
    return window.localStorage.getItem(savedKey(email)) ?? '[]';
  } catch {
    return '[]';
  }
}

function parseSaved(raw: string): SavedPost[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPost[]) : [];
  } catch {
    return [];
  }
}

function writeSaved(email: string, list: SavedPost[]): void {
  try {
    window.localStorage.setItem(savedKey(email), JSON.stringify(list));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(SAVED_EVENT));
}

/** Completes a save started before sign-in. Returns its title if applied. */
function applyPendingSave(email: string): string | null {
  try {
    const raw = window.localStorage.getItem(PENDING_SAVE_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(PENDING_SAVE_KEY);
    const pending = JSON.parse(raw) as PostRef;
    const list = parseSaved(readSavedRaw(email));
    if (!pending.slug || list.some((p) => p.slug === pending.slug)) return null;
    writeSaved(email, [{ ...pending, savedAt: Date.now() }, ...list]);
    return pending.title;
  } catch {
    return null;
  }
}

async function fetchSessionEmail(): Promise<string | null> {
  try {
    const res = await fetch('/api/auth/session', { cache: 'no-store' });
    const data = (await res.json()) as { email?: string | null };
    return data.email ?? null;
  } catch {
    return null;
  }
}

export function AccountProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [dialog, setDialog] = useState<{ open: boolean; reason?: string }>({
    open: false,
  });
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string): void => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => {
      setToast(null);
    }, 3200);
    return () => {
      window.clearTimeout(t);
    };
  }, [toast]);

  /** Adopt a session result; finish any save that was waiting on sign-in. */
  const adopt = useCallback((next: string | null): void => {
    setEmail(next);
    if (!next) return;
    const title = applyPendingSave(next);
    if (title) setToast(`Saved “${title}”`);
  }, []);

  const refresh = useCallback(async (): Promise<string | null> => {
    const next = await fetchSessionEmail();
    adopt(next);
    return next;
  }, [adopt]);

  // Initial session + handle return from the emailed magic link.
  useEffect(() => {
    void fetchSessionEmail().then((current) => {
      adopt(current);
      const url = new URL(window.location.href);
      const flag = url.searchParams.get('signin');
      if (!flag) return;
      url.searchParams.delete('signin');
      window.history.replaceState(window.history.state, '', url.toString());
      if (flag === 'ok' && current) {
        setToast(`You're in — ${current}`);
        pingOtherTabs();
      } else if (SIGNIN_FLAGS[flag]) {
        setToast(SIGNIN_FLAGS[flag]);
      }
    });

    const recheck = (): void => {
      void fetchSessionEmail().then(adopt);
    };
    const onStorage = (e: StorageEvent): void => {
      if (e.key === AUTH_PING_KEY) recheck();
    };
    window.addEventListener('focus', recheck);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('focus', recheck);
      window.removeEventListener('storage', onStorage);
    };
  }, [adopt]);

  // Saved list lives in localStorage, per signed-in email.
  const savedRaw = useSyncExternalStore(
    subscribeSaved,
    () => (email ? readSavedRaw(email) : '[]'),
    () => '[]',
  );
  const saved = useMemo(() => parseSaved(savedRaw), [savedRaw]);

  const isSaved = useCallback(
    (slug: string): boolean => saved.some((p) => p.slug === slug),
    [saved],
  );

  const openSignIn = useCallback((reason?: string): void => {
    setDialog({ open: true, reason });
  }, []);

  const toggleSave = useCallback(
    (post: PostRef): void => {
      if (!email) {
        try {
          window.localStorage.setItem(PENDING_SAVE_KEY, JSON.stringify(post));
        } catch {
          // ignore
        }
        setDialog({
          open: true,
          reason: `Sign in to save “${post.title}” and find it again on any visit.`,
        });
        return;
      }
      const exists = saved.some((p) => p.slug === post.slug);
      writeSaved(
        email,
        exists
          ? saved.filter((p) => p.slug !== post.slug)
          : [{ ...post, savedAt: Date.now() }, ...saved],
      );
      setToast(exists ? 'Removed from saved' : `Saved “${post.title}”`);
    },
    [email, saved],
  );

  const signOut = useCallback(async (): Promise<void> => {
    setEmail(null);
    try {
      window.localStorage.removeItem(PENDING_SAVE_KEY);
    } catch {
      // ignore
    }
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
    } catch {
      // The cookie is httpOnly; if this failed, the next check restores truth.
    }
    pingOtherTabs();
    setToast('Signed out');
  }, []);

  const value = useMemo<AccountContextValue>(
    () => ({
      email,
      saved,
      isSaved,
      toggleSave,
      openSignIn,
      signOut,
      refresh,
      notify,
    }),
    [email, saved, isSaved, toggleSave, openSignIn, signOut, refresh, notify],
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
      <SignInDialog
        open={dialog.open}
        reason={dialog.reason}
        onClose={() => {
          setDialog({ open: false });
          try {
            // Closing without signing in cancels a pending save.
            if (!email) window.localStorage.removeItem(PENDING_SAVE_KEY);
          } catch {
            // ignore
          }
        }}
        onSignedIn={(signedInEmail) => {
          adopt(signedInEmail);
          pingOtherTabs();
          setDialog({ open: false });
          setToast(`You're in — ${signedInEmail}`);
        }}
        refresh={refresh}
      />
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4"
      >
        {toast ? (
          <div
            className="rounded-full border px-4 py-2 text-[13px] shadow-lg"
            style={{
              fontFamily: 'var(--font-ui)',
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
            }}
          >
            {toast}
          </div>
        ) : null}
      </div>
    </AccountContext.Provider>
  );
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside AccountProvider');
  return ctx;
}
