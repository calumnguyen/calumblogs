'use client';

import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/*
 * The element focused just before a dialog opened. Tracked globally because
 * autoFocus inside the dialog moves focus before this hook's effect runs.
 */
let lastOutside: HTMLElement | null = null;
let tracking = false;
function trackFocus(): void {
  if (tracking || typeof document === 'undefined') return;
  tracking = true;
  document.addEventListener(
    'focusin',
    (e) => {
      const el = e.target;
      if (el instanceof HTMLElement && !el.closest('[role="dialog"]')) lastOutside = el;
    },
    true,
  );
}
if (typeof document !== 'undefined') trackFocus();

/**
 * Modal dialog focus (WCAG 2.4.3 / 2.1.2): moves focus into the dialog when
 * it opens, keeps Tab inside it, closes on Escape (when `onEscape` is given),
 * and hands focus back to whatever opened it.
 */
export function useDialogFocus<T extends HTMLElement>(
  open: boolean,
  onEscape?: () => void,
): React.RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const escapeRef = useRef(onEscape);

  useEffect(() => {
    escapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    const opener =
      active instanceof HTMLElement && active !== document.body && !active.closest('[role="dialog"]')
        ? active
        : lastOutside;

    const focusables = (): HTMLElement[] =>
      ref.current
        ? [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            (el) => el.offsetParent !== null || el === document.activeElement,
          )
        : [];

    // Let the dialog render (and any autoFocus run) before deciding.
    const frame = window.requestAnimationFrame(() => {
      const root = ref.current;
      if (!root || root.contains(document.activeElement)) return;
      const first = root.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[0];
      if (first) {
        first.focus();
      } else {
        root.tabIndex = -1;
        root.focus();
      }
    });

    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && escapeRef.current) {
        e.preventDefault();
        escapeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !ref.current?.contains(active))) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (active === last || !ref.current?.contains(active))) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      if (opener?.isConnected) opener.focus();
    };
  }, [open]);

  return ref;
}
