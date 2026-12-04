import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { parseHobbyForm } from '@/lib/hobby-form';
import { deleteHobbyEntry, getHobbyEntry, hasHobbyStorage, saveHobbyEntry, topOrder } from '@/lib/hobby-store';
import { hobbyGroup, type HobbyEntry } from '@/lib/hobbies';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: Ctx): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ error: 'Connect Redis to edit hobbies.' }, { status: 503 });
  try {
    const { id } = await params;
    const existing = await getHobbyEntry(id);
    if (!existing) return NextResponse.json({ error: 'That entry is gone.' }, { status: 404 });
    const parsed = await parseHobbyForm(await request.formData(), existing);
    if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
    // Moving to another section puts it at the top there.
    const sameGroup = hobbyGroup(parsed.entry.kind) === hobbyGroup(existing.kind);
    const entry = {
      ...parsed.entry,
      id,
      createdAt: existing.createdAt,
      order: sameGroup ? existing.order : await topOrder(parsed.entry),
    } as HobbyEntry;
    await saveHobbyEntry(entry);
    return NextResponse.json({ ok: true, entry });
  } catch (error) {
    console.error('[hobbies] Failed to update entry', error);
    return NextResponse.json({ error: 'Couldn’t save your changes. Try again.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ error: 'Connect Redis to edit hobbies.' }, { status: 503 });
  try {
    const { id } = await params;
    const removed = await deleteHobbyEntry(id);
    return removed
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'That entry is gone.' }, { status: 404 });
  } catch (error) {
    console.error('[hobbies] Failed to delete entry', error);
    return NextResponse.json({ error: 'Couldn’t delete the entry. Try again.' }, { status: 500 });
  }
}
