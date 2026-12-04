import type { HobbyEntry, HobbyFields } from '@/lib/hobbies';

const MAX_COVER_BYTES = 512 * 1024;
const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Reads the add/edit hobby form. When editing, the cover is optional and
 * the existing one is kept unless a new file is chosen.
 */
export async function parseHobbyForm(
  form: FormData,
  existing?: HobbyEntry,
): Promise<{ entry: HobbyFields } | { error: string }> {
  const text = (name: string): string => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim().slice(0, 240) : '';
  };
  const name = text('name');
  const kind = text('kind');
  const file = form.get('cover');
  const hasFile = file instanceof File && file.size > 0;

  if (!name) return { error: 'Add a name.' };
  if (hasFile && (file.size > MAX_COVER_BYTES || !COVER_TYPES.includes(file.type))) {
    return { error: 'The cover must be a JPG, PNG or WebP up to 512 KB.' };
  }
  if (!hasFile && !existing) return { error: 'Add a cover image (JPG, PNG or WebP, up to 512 KB).' };

  const cover = hasFile
    ? `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`
    : (existing?.cover ?? '');

  if (kind === 'song' || kind === 'album') {
    const artists = text('artists');
    if (!artists) return { error: 'Add the artist(s).' };
    return { entry: { name, cover, kind, artists } };
  }
  if (kind === 'eyeing' || kind === 'attended') {
    const location = text('location');
    const dates = text('dates');
    if (!location || !dates) return { error: 'Add the location and the date(s).' };
    return { entry: { name, cover, kind, location, dates } };
  }
  return { error: 'Choose a type.' };
}
