'use client';

import React, { useRef, useState } from 'react';
import { Check, Download, Link2, Share, X } from 'lucide-react';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

type Status = 'idle' | 'loading' | 'ready' | 'error';

/**
 * "Share" opens a story card of the piece (like Spotify's), ready for an
 * Instagram or Facebook story. On phones the system share sheet takes the
 * image straight to the app; elsewhere it can be saved, or the link copied.
 * The image is fetched before the share button is tapped, because browsers
 * only allow sharing straight from a tap.
 */
export function ShareStory({ slug, title }: { slug: string; title: string }): React.JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<File | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [copied, setCopied] = useState(false);
  const src = `/api/story/${encodeURIComponent(slug)}`;
  const fileName = `memento-mori-${slug}.png`;

  const open = async (): Promise<void> => {
    dialog.current?.showModal();
    setCopied(false);
    if (file.current) return;
    setStatus('loading');
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const f = new File([blob], fileName, { type: 'image/png' });
      file.current = f;
      setImageUrl(URL.createObjectURL(blob));
      setCanShareFiles(typeof navigator.canShare === 'function' && navigator.canShare({ files: [f] }));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  const share = async (): Promise<void> => {
    if (!file.current) return;
    try {
      // Only the image: with a link attached, some apps (Instagram) drop it.
      await navigator.share({ files: [file.current], title });
    } catch {
      // Cancelled, or the app said no. Nothing to do.
    }
  };

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0] ?? window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const btn =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-40';

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          void open();
        }}
        className="inline-flex items-center gap-1.5 py-2.5 underline underline-offset-4 hover:text-[var(--ink)] cursor-pointer"
      >
        <Share className="size-3.5" aria-hidden="true" />
        Share
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`share-${slug}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="memento-dialog m-auto w-[calc(100%-2rem)] max-w-sm overflow-visible rounded-3xl border p-0 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
      >
        <div className="relative px-5 pt-5 pb-5 text-left">
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close"
              className="absolute right-2 top-2 inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              style={{ color: 'var(--muted)' }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>
          <h2 id={`share-${slug}`} className="pr-10 text-xl italic" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Share to a story
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
            {canShareFiles
              ? 'Tap Share, pick Instagram or Facebook, then Story. Add a link sticker so people can find it.'
              : 'Save the card and post it to your Instagram or Facebook story, or copy the link.'}
          </p>

          <div
            className="mx-auto mt-4 grid aspect-[9/16] w-full max-w-[min(15rem,42vh)] place-items-center overflow-hidden rounded-2xl border"
            style={{ borderColor: 'var(--border)', backgroundColor: '#100e0c' }}
          >
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- a blob: URL, not something next/image can load
              <img src={imageUrl} alt={`Story card for “${title}”`} className="size-full object-cover" />
            ) : (
              <span role="status" className="text-[13px]" style={{ ...ui, color: 'rgba(236,230,220,0.7)' }}>
                {status === 'error' ? 'Couldn’t make the card. Try again.' : 'Making the card…'}
              </span>
            )}
          </div>

          <div className="mt-5 grid gap-2" style={ui}>
            {canShareFiles ? (
              <button
                type="button"
                disabled={status !== 'ready'}
                onClick={() => {
                  void share();
                }}
                className={btn}
                style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                <Share className="size-4" aria-hidden="true" />
                Share
              </button>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={imageUrl ?? src}
                download={fileName}
                aria-disabled={status !== 'ready'}
                className={`${btn} border aria-disabled:pointer-events-none aria-disabled:opacity-40`}
                style={
                  canShareFiles
                    ? { borderColor: 'var(--border-strong)', color: 'var(--ink-soft)' }
                    : { backgroundColor: 'var(--ink)', color: 'var(--bg)', borderColor: 'transparent' }
                }
              >
                <Download className="size-4" aria-hidden="true" />
                Save image
              </a>
              <button
                type="button"
                onClick={() => {
                  void copy();
                }}
                className={`${btn} border`}
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-soft)' }}
              >
                {copied ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
                <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
