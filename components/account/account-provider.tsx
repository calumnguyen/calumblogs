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
import { useRouter } from 'next/navigation';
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

export interface Profile {
  name: string;
}

interface AccountContextValue {
  /** undefined while loading, null when signed out. */
  email: string | null | undefined;
  /** True when Calum is signed in with the author passcode. */
  author: boolean;
  saved: SavedPost[];
  /** What the visitor told us about themselves (kept on this device). */
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  /** After the visitor proves a new address, move their things over to it. */
  adoptEmailChange: (newEmail: string) => void;
  /**
   * Erase the account: conversations on the server, saved pieces and details
   * on this device, then sign out. Needs the typed confirmation phrase.
   */
  deleteAccount: (confirm: string) => Promise<string | null>;
  /** Replies from Calum the visitor hasn't opened. */
  unreadMessages: number;
  refreshMessages: () => Promise<void>;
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
const profileKey = (email: string): string => `calum-profile:${email}`;
const LAST_EMAIL_KEY = 'calum-last-email';
const EMPTY_PROFILE: Profile = { name: '' };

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
  stale: 'A newer key was sent. Use the latest email.',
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

function readProfileRaw(email: string): string {
  try {
    return window.localStorage.getItem(profileKey(email)) ?? '{}';
  } catch {
    return '{}';
  }
}

function parseProfile(raw: string): Profile {
  try {
    const p = JSON.parse(raw) as Partial<Profile>;
    return { name: typeof p.name === 'string' ? p.name : '' };
  } catch {
    return EMPTY_PROFILE;
  }
}

function writeProfile(email: string, profile: Profile): void {
  try {
    window.localStorage.setItem(profileKey(email), JSON.stringify(profile));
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

interface SessionState {
  email: string | null;
  author: boolean;
  /** Set for the crush: their name, to fill an empty profile. */
  crushName?: string;
}

async function fetchSession(): Promise<SessionState> {
  try {
    const res = await fetch('/api/auth/session', { cache: 'no-store' });
    const data = (await res.json()) as { email?: string | null; author?: boolean; crushName?: string };
    return {
      email: data.email ?? null,
      author: data.author === true,
      crushName: typeof data.crushName === 'string' ? data.crushName : undefined,
    };
  } catch {
    return { email: null, author: false };
  }
}

export function AccountProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [author, setAuthor] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const router = useRouter();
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
  const adopt = useCallback((session: SessionState): void => {
    const next = session.email;
    setEmail(next);
    setAuthor(session.author);
    if (!next) return;
    if (session.crushName && !parseProfile(readProfileRaw(next)).name) {
      writeProfile(next, { ...parseProfile(readProfileRaw(next)), name: session.crushName });
    }
    const title = applyPendingSave(next);
    if (title) setToast(`Added “${title}” to favorites`);
  }, []);

  const refresh = useCallback(async (): Promise<string | null> => {
    const session = await fetchSession();
    adopt(session);
    return session.email;
  }, [adopt]);

  // Initial session + handle return from the emailed magic link.
  useEffect(() => {
    void fetchSession().then((session) => {
      adopt(session);
      const current = session.email;
      const url = new URL(window.location.href);
      const flag = url.searchParams.get('signin');
      if (!flag) return;
      url.searchParams.delete('signin');
      window.history.replaceState(window.history.state, '', url.toString());
      if (flag === 'ok' && current) {
        setToast(`You're in as ${current}`);
        pingOtherTabs();
      } else if (SIGNIN_FLAGS[flag]) {
        setToast(SIGNIN_FLAGS[flag]);
      }
    });

    const recheck = (): void => {
      void fetchSession().then(adopt);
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

  const profileRaw = useSyncExternalStore(
    subscribeSaved,
    () => (email ? readProfileRaw(email) : '{}'),
    () => '{}',
  );
  const profile = useMemo(() => parseProfile(profileRaw), [profileRaw]);

  const updateProfile = useCallback(
    (patch: Partial<Profile>): void => {
      if (!email) return;
      writeProfile(email, { ...parseProfile(readProfileRaw(email)), ...patch });
    },
    [email],
  );

  const adoptEmailChange = useCallback(
    (newEmail: string): void => {
      const from = email;
      if (from && from !== newEmail) {
        // Merge saved pieces (no duplicates) and carry the profile across.
        const merged = [...parseSaved(readSavedRaw(newEmail))];
        for (const p of parseSaved(readSavedRaw(from))) {
          if (!merged.some((m) => m.slug === p.slug)) merged.push(p);
        }
        writeSaved(newEmail, merged);
        writeProfile(newEmail, parseProfile(readProfileRaw(from)));
        try {
          window.localStorage.removeItem(savedKey(from));
          window.localStorage.removeItem(profileKey(from));
          window.localStorage.setItem(LAST_EMAIL_KEY, newEmail);
        } catch {
          // ignore
        }
      }
      setEmail(newEmail);
      pingOtherTabs();
      setToast('Email updated');
    },
    [email],
  );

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
          reason: `Sign in to add “${post.title}” to your favorites and find it again on any visit.`,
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
      setToast(exists ? 'Removed from favorites' : `Added “${post.title}” to favorites`);
    },
    [email, saved],
  );

  const signOut = useCallback(async (): Promise<void> => {
    setEmail(null);
    setAuthor(false);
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
    // Server-rendered pages (the writing room) re-check their access.
    router.refresh();
  }, [router]);

  const refreshMessages = useCallback(async (): Promise<void> => {
    if (!email || author) {
      setUnreadMessages(0);
      return;
    }
    try {
      const res = await fetch('/api/messages', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { threads?: { unread: boolean }[] };
      setUnreadMessages((data.threads ?? []).filter((t) => t.unread).length);
    } catch {
      // Keep the last count.
    }
  }, [email, author]);

  // Check for new replies when signed in, and whenever the tab comes back.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshMessages();
    const onFocus = (): void => {
      void refreshMessages();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshMessages]);

  const deleteAccount = useCallback(
    async (confirm: string): Promise<string | null> => {
      const gone = email;
      try {
        const res = await fetch('/api/account', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirm }),
        });
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          return data.error ?? 'Couldn’t delete right now.';
        }
      } catch {
        return 'Network hiccup. Try again.';
      }
      if (gone) {
        try {
          window.localStorage.removeItem(savedKey(gone));
          window.localStorage.removeItem(profileKey(gone));
          window.localStorage.removeItem(PENDING_SAVE_KEY);
          if (window.localStorage.getItem(LAST_EMAIL_KEY) === gone) {
            window.localStorage.removeItem(LAST_EMAIL_KEY);
          }
        } catch {
          // ignore
        }
        window.dispatchEvent(new Event(SAVED_EVENT));
      }
      setEmail(null);
      setAuthor(false);
      setUnreadMessages(0);
      pingOtherTabs();
      setToast('Account deleted');
      router.push('/');
      return null;
    },
    [email, router],
  );

  const value = useMemo<AccountContextValue>(
    () => ({
      email,
      author,
      saved,
      profile,
      updateProfile,
      adoptEmailChange,
      deleteAccount,
      unreadMessages,
      refreshMessages,
      isSaved,
      toggleSave,
      openSignIn,
      signOut,
      refresh,
      notify,
    }),
    [
      email,
      author,
      saved,
      profile,
      updateProfile,
      adoptEmailChange,
      deleteAccount,
      unreadMessages,
      refreshMessages,
      isSaved,
      toggleSave,
      openSignIn,
      signOut,
      refresh,
      notify,
    ],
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
          setEmail(signedInEmail);
          // The server decides who's the author; ask it rather than guess.
          void refresh();
          pingOtherTabs();
          setDialog({ open: false });
          setToast(`You're in as ${signedInEmail}`);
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
