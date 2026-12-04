'use client';

/**
 * Essential cookies remember sign-in and site choices.
 * Optional browser storage, including guest reading history, checks `allowsOptional()`.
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
