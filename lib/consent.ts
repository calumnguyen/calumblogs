'use client';

/**
 * Cookie choice. Today the site only sets cookies it needs (staying signed
 * in, remembering "what brings you here"), so both answers behave the same.
 * Anything optional added later (analytics…) must check `allowsOptional()`.
 */
export type CookieChoice = 'all' | 'essential';

const KEY = 'calum-cookie-choice';
export const CONSENT_EVENT = 'calum-consent-change';

export function readChoice(): CookieChoice | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === 'all' || v === 'essential' ? v : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: CookieChoice): void {
  try {
    window.localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked: ask again next visit.
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/** Reopen the banner (footer "Cookie settings"). */
export function resetChoice(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function allowsOptional(): boolean {
  return readChoice() === 'all';
}
