import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { hasHobbyStorage, moveHobbyEntry } from '@/lib/hobby-store';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Ctx): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Author only.' }, { status: 401 });
  if (!hasHobbyStorage()) return NextResponse.json({ error: 'Connect Redis to edit hobbies.' }, { status: 503 });
  try {
    const { id } = await params;
    const body = (await request.json().catch(() => ({}))) as { direction?: unknown };
    if (body.direction !== 'up' && body.direction !== 'down') {
      return NextResponse.json({ error: 'Say up or down.' }, { status: 400 });
    }
    const moved = await moveHobbyEntry(id, body.direction);
    return NextResponse.json({ ok: moved });
  } catch (error) {
    console.error('[hobbies] Failed to move entry', error);
    return NextResponse.json({ error: 'Couldn’t move the entry. Try again.' }, { status: 500 });
  }
}
