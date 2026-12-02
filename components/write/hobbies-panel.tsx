'use client';

import Link from 'next/link';
import { useState } from 'react';

const field = 'w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2';

export function HobbiesPanel({ available }: { available: boolean }): React.JSX.Element {
  const [kind, setKind] = useState('song');
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  const music = kind === 'song' || kind === 'album';
  const publish = async (form: HTMLFormElement): Promise<void> => {
    if (pending) return;
    setStatus('');
    setPending(true);
    try {
      const response = await fetch('/api/admin/hobbies', { method: 'POST', body: new FormData(form) });
      const data = (await response.json()) as { error?: string };
      setStatus(response.ok ? 'Added to Off the clock.' : (data.error ?? 'Couldn’t save the entry.'));
      if (response.ok) setKind('song');
      if (response.ok) form.reset();
    } catch {
      setStatus('Couldn’t save the entry. Try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="space-y-4 py-6" aria-labelledby="hobby-panel-heading">
      <h2 id="hobby-panel-heading" className="text-2xl">Add to Off the clock</h2>
      <Link href="/hobbies" className="inline-block text-sm underline underline-offset-4">View Off the clock</Link>
      {!available ? <p role="status">Connect Redis to save entries from this portal.</p> : (
        <form className="grid gap-4" onSubmit={(event) => {
          event.preventDefault();
          void publish(event.currentTarget);
        }}>
          <label className="grid gap-2">Type
            <select name="kind" value={kind} onChange={(event) => { setKind(event.target.value); }} className={field}>
              <option value="song">Song</option>
              <option value="album">Album</option>
              <option value="eyeing">Event I’m eyeing</option>
              <option value="attended">Event I attended</option>
            </select>
          </label>
          <label className="grid gap-2">{music ? 'Name' : 'Event name'}<input name="name" required maxLength={240} className={field} /></label>
          {music ? (
            <label className="grid gap-2">Artist(s)<input name="artists" required maxLength={240} className={field} /></label>
          ) : (
            <>
              <label className="grid gap-2">Location<input name="location" required maxLength={240} className={field} /></label>
              <label className="grid gap-2">Date, dates, or date range<input name="dates" required maxLength={240} className={field} /></label>
            </>
          )}
          <label className="grid gap-2">Cover image (JPG, PNG or WebP, up to 512 KB)
            <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" required className={field} />
          </label>
          <button type="submit" disabled={pending} className="w-fit rounded-full bg-[var(--ink)] px-5 py-2 text-[var(--bg)] disabled:opacity-50">
            {pending ? 'Adding…' : 'Add entry'}
          </button>
          <p role="status">{status}</p>
        </form>
      )}
    </section>
  );
}
