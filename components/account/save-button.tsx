'use client';

import React from 'react';
import { PressedFlowerIcon } from '@/components/botanical/botanical-icons';
import { useAccount } from './account-provider';

interface SaveButtonProps {
  slug: string;
  title: string;
  /** `pill` shows a label, `icon` is a bare icon for list rows. */
  variant?: 'pill' | 'icon';
  className?: string;
}

export function SaveButton({
  slug,
  title,
  variant = 'pill',
  className = '',
}: SaveButtonProps): React.JSX.Element {
  const { isSaved, toggleSave } = useAccount();
  const saved = isSaved(slug);

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave({ slug, title });
        }}
        className={`p-2.5 -m-1 sm:p-1.5 sm:m-0 rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer ${className}`}
        style={{ color: saved ? 'var(--accent-rose)' : 'var(--muted)' }}
        aria-pressed={saved}
        aria-label={saved ? `Remove “${title}” from saved` : `Save “${title}”`}
        title={saved ? 'Saved' : 'Save for favorite'}
      >
        <PressedFlowerIcon className={`size-4 ${saved ? 'scale-110' : ''} transition-transform`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        toggleSave({ slug, title });
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:border-[var(--border-strong)] cursor-pointer ${className}`}
      style={{
        fontFamily: 'var(--font-ui)',
        borderColor: saved ? 'var(--accent-rose)' : 'var(--border)',
        color: saved ? 'var(--accent-rose)' : 'var(--ink-soft)',
      }}
      aria-pressed={saved}
    >
      <PressedFlowerIcon className="size-3.5" />
      <span>{saved ? 'Saved' : 'Save for favorite'}</span>
    </button>
  );
}
