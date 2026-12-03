'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useDialogFocus } from '@/lib/use-dialog-focus';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

export const iconBtn =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] disabled:pointer-events-none disabled:opacity-30 cursor-pointer';
export const fieldClass =
  'mt-1.5 w-full rounded-lg border bg-[var(--bg)] px-3 py-2.5 text-base sm:text-sm outline-none focus:border-[var(--ink-soft)]';
export const fieldStyle: React.CSSProperties = { ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' };
export const labelClass = 'block text-[13px] font-medium';

/** The author room's dialog: centred on desktop, a bottom sheet on phones. */
export function Modal({
  labelledBy,
  onClose,
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  children: React.ReactNode;
}): React.JSX.Element {
  const panelRef = useDialogFocus<HTMLDivElement>(true, onClose);
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div
        aria-hidden="true"
        className="absolute inset-0 cursor-default"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-2xl border p-6 sm:max-w-md sm:rounded-xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
          style={{ color: 'var(--muted)' }}
          aria-label="Close"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}
