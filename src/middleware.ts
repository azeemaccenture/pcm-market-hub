import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Enforce access before any protected page is served. A rewrite (not a redirect)
// keeps the requested URL and returns the unlock page's markup instead — the
// protected page's HTML and route bundle are never sent to an unverified client.
export function middleware(request: NextRequest) {
  const session = request.cookies.get('pcm_session')?.value
  if (session !== 'ok') {
    const url = request.nextUrl.clone()
    url.pathname = '/unlock'
    return NextResponse.rewrite(url)
  }
  return NextResponse.next()
}

// Run on everything except the unlock page, the verify endpoint, and static
// assets. No crypto is involved, so the default edge runtime is fine.
export const config = {
  matcher: [
    '/((?!api/verify-password|unlock|_next/static|_next/image|favicon.ico|robots.txt).*)',
  ],
}
