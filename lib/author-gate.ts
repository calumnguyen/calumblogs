import { notFound } from 'next/navigation';
import { isAuthorEmail } from '@/lib/admin-auth';
import { getVisitorEmail } from '@/lib/visitor-auth';

/**
 * Who is at the author room's door: Calum, or someone who still needs to
 * sign in. Anyone signed in as somebody else gets a plain 404.
 */
export async function authorAccess(): Promise<'author' | 'sign-in'> {
  const email = await getVisitorEmail();
  const author = isAuthorEmail(email);
  if (email && !author) notFound();
  return author ? 'author' : 'sign-in';
}
