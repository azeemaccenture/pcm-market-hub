// The session cookie is an unsigned presence flag, not a proof of authentication.
// Anyone who knows the cookie name can set it manually and bypass the password.
// This is an accepted trade-off: the gate exists to stop casual URL discovery,
// and no market data is ever transmitted or stored server-side, so a bypass
// yields an empty form. Do not describe this as authentication.

import { NextResponse } from 'next/server'

const COOKIE_MAX_AGE = 60 * 60 * 8 // 8 hours

/**
 * Constant-work comparison. Requires equal length (a length check runs first),
 * then XORs every character without short-circuiting, so response timing does
 * not leak how many leading characters were correct.
 */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

export async function POST(request: Request) {
  let password: unknown
  try {
    const body = await request.json()
    password = (body as Record<string, unknown>)?.password
  } catch {
    return NextResponse.json({ error: 'Malformed request body.' }, { status: 400 })
  }

  if (typeof password !== 'string') {
    return NextResponse.json({ error: 'Malformed request body.' }, { status: 400 })
  }

  const expected = process.env.APP_PASSWORD
  if (!expected) {
    // Never fall back to a hardcoded default.
    console.error('APP_PASSWORD environment variable is not set.')
    return NextResponse.json({ success: false })
  }

  if (safeEqual(password, expected)) {
    const response = NextResponse.json({ success: true })
    response.cookies.set('pcm_session', 'ok', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
      maxAge: COOKIE_MAX_AGE,
    })
    return response
  }

  // Fixed delay on failure to blunt automated guessing. No rate limiting:
  // serverless functions do not share memory between invocations so a counter
  // would be ineffective.
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return NextResponse.json({ success: false })
}
