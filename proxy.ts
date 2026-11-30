import { NextResponse, type NextRequest } from 'next/server';
import {
  AUDIENCE_COOKIE,
  AUDIENCE_COOKIE_MAX_AGE,
  AUDIENCE_HOME,
  AUDIENCE_QUERY_KEY,
  isAudience,
} from '@/lib/audience';

/**
 * `/` is the welcome. Visitors who already chose go straight to their
 * path's page, and `/?for=recruiter`-style links land there and remember it.
 */
export function proxy(request: NextRequest): NextResponse {
  const fromQuery = request.nextUrl.searchParams.get(AUDIENCE_QUERY_KEY);
  if (isAudience(fromQuery)) {
    const url = request.nextUrl.clone();
    url.pathname = AUDIENCE_HOME[fromQuery];
    url.searchParams.delete(AUDIENCE_QUERY_KEY);
    const response = NextResponse.redirect(url);
    response.cookies.set(AUDIENCE_COOKIE, fromQuery, {
      path: '/',
      maxAge: AUDIENCE_COOKIE_MAX_AGE,
      sameSite: 'lax',
    });
    return response;
  }

  const saved = request.cookies.get(AUDIENCE_COOKIE)?.value;
  if (isAudience(saved) && AUDIENCE_HOME[saved] !== '/') {
    const url = request.nextUrl.clone();
    url.pathname = AUDIENCE_HOME[saved];
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
