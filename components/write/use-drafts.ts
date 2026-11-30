'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import type { AuthorDraft } from '@/lib/author-draft';

/** Drafts live in this browser only — the room says so wherever it matters. */
const DRAFTS_KEY = 'calum-author-drafts';
const DRAFTS_EVENT = 'calum-drafts-change';

function subscribe(callback: () => void): () => void {
  window.addEventListener('storage', callback);
  window.addEventListener(DRAFTS_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(DRAFTS_EVENT, callback);
  };
}

function readRaw(): string {
  try {
    return window.localStorage.getItem(DRAFTS_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function parse(raw: string): AuthorDraft[] {
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? (list as AuthorDraft[]) : [];
  } catch {
    return [];
  }
}

function write(list: AuthorDraft[]): void {
  try {
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(list));
  } catch {
    // Storage full or blocked: the editor keeps its own copy meanwhile.
  }
  window.dispatchEvent(new Event(DRAFTS_EVENT));
}

export interface DraftStore {
  /** Newest first. */
  drafts: AuthorDraft[];
  ready: boolean;
  save: (draft: AuthorDraft) => void;
  remove: (id: string) => void;
}

export function useDrafts(): DraftStore {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '');
  const drafts = useMemo(
    () => parse(raw || '[]').sort((a, b) => b.updatedAt - a.updatedAt),
    [raw],
  );

  const save = useCallback((draft: AuthorDraft): void => {
    const list = parse(readRaw()).filter((d) => d.id !== draft.id);
    write([draft, ...list]);
  }, []);

  const remove = useCallback((id: string): void => {
    write(parse(readRaw()).filter((d) => d.id !== id));
  }, []);

  return { drafts, ready: raw !== '', save, remove };
}
