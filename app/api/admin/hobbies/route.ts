import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { addHobbyEntry, hasHobbyStorage } from '@/lib/hobby-store';
import type { HobbyEntry } from '@/lib/hobbies';

export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ error: 'Connect Redis to publish hobbies.' }, { status: 503 });
  try {
    const form = await request.formData();
    const text = (key: string): string => {
      const value = form.get(key);
      return typeof value === 'string' ? value.trim().slice(0, 240) : '';
    };
    const name = text('name');
    const artists = text('artists');
    const location = text('location');
    const dates = text('dates');
    const kind = text('kind');
    const file = form.get('cover');
    const maxCoverBytes = 512 * 1024;
    const validCover = file instanceof File && file.size > 0 && file.size <= maxCoverBytes
      && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);

    if (!name || !validCover) {
      return NextResponse.json({ error: 'Enter a name and add a JPG, PNG or WebP cover up to 512 KB.' }, { status: 400 });
    }
    const cover = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
    const base = { id: randomUUID(), name, cover, createdAt: Date.now() };
    let entry: HobbyEntry;
    if ((kind === 'song' || kind === 'album') && artists) {
      entry = { ...base, kind, artists };
    } else if ((kind === 'eyeing' || kind === 'attended') && location && dates) {
      entry = { ...base, kind, location, dates };
    } else {
      return NextResponse.json({ error: 'Add the artist or the event location and date(s).' }, { status: 400 });
    }
    await addHobbyEntry(entry);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('[hobbies] Failed to save entry', error);
    return NextResponse.json({ error: 'Couldn’t save the entry. Try again.' }, { status: 500 });
  }
}
