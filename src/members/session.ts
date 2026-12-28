import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'

import { getServerSideURL } from '@/utilities/getURL'

/**
 * Who reads the mailbox, in a signed cookie. A member is deliberately not a
 * Payload user: the admin panel and the REST API do not know this cookie.
 */
export const MEMBER_COOKIE = 'member-session'

const SESSION_SECONDS = 30 * 24 * 60 * 60

const AUDIENCE = 'member-space'

const secret = () => new TextEncoder().encode(process.env.PAYLOAD_SECRET)

export const signMemberSession = (email: string) =>
  new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience(AUDIENCE)
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secret())

export const readMemberSession = async (token: string) => {
  try {
    const { payload } = await jwtVerify<{ email: string }>(token, secret(), {
      algorithms: ['HS256'],
      audience: AUDIENCE,
    })

    return payload.email
  } catch {
    return null
  }
}

export const startMemberSession = async (email: string) => {
  const cookieStore = await cookies()

  cookieStore.set(MEMBER_COOKIE, await signMemberSession(email), {
    httpOnly: true,
    maxAge: SESSION_SECONDS,
    sameSite: 'lax',
    // A local run is on http, where a browser can refuse a Secure cookie.
    secure: getServerSideURL().startsWith('https:'),
  })
}

/** The address of the member who makes this request, or null. */
export const getMemberEmail = async () => {
  const token = (await cookies()).get(MEMBER_COOKIE)?.value

  return token ? readMemberSession(token) : null
}
