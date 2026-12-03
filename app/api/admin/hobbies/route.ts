import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { parseHobbyForm } from '@/lib/hobby-form';
import { hasHobbyStorage, hobbyEntries, saveHobbyEntry, topOrder } from '@/lib/hobby-store';
import type { HobbyEntry } from '@/lib/hobbies';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ entries: [], available: false });
  try {
    return NextResponse.json({ entries: await hobbyEntries(), available: true });
  } catch (error) {
    console.error('[hobbies] Failed to list entries', error);
    return NextResponse.json({ error: 'Couldn’t load your hobbies. Try again.' }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ error: 'Connect Redis to publish hobbies.' }, { status: 503 });
  try {
    const parsed = await parseHobbyForm(await request.formData());
    if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const entry = {
      ...parsed.entry,
      id: randomUUID(),
      createdAt: Date.now(),
      order: await topOrder(parsed.entry),
    } as HobbyEntry;
    await saveHobbyEntry(entry);
    return NextResponse.json({ ok: true, entry }, { status: 201 });
  } catch (error) {
    console.error('[hobbies] Failed to save entry', error);
    return NextResponse.json({ error: 'Couldn’t save the entry. Try again.' }, { status: 500 });
  }
}
