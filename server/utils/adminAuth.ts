import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

/**
 * Admin session cookie. The value is an HMAC-signed token (`v1.<exp>.<sig>`),
 * never the raw ADMIN_SESSION_SECRET. `httpOnly` so page scripts cannot read it;
 * `secure` only when the request itself is HTTPS (local HTTP dev still works).
 */
export const ADMIN_COOKIE = 'admin-auth'
const TOKEN_TTL_MS = 60 * 60 * 24 * 7 * 1000

const sessionSecret = () => {
  const config = useRuntimeConfig()
  return String(process.env.ADMIN_SESSION_SECRET || config.adminSessionSecret || '')
}

export const safeEqualString = (left: string, right: string) => {
  const a = createHash('sha256').update(left).digest()
  const b = createHash('sha256').update(right).digest()
  return timingSafeEqual(a, b)
}

const sign = (payload: string, secret: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url')

export const createAdminToken = (secret: string, now = Date.now()) => {
  const payload = `v1.${now + TOKEN_TTL_MS}`
  return `${payload}.${sign(payload, secret)}`
}

export const isValidAdminToken = (token: string, secret: string, now = Date.now()) => {
  if (!secret || !token) return false

  const parts = token.split('.')
  if (parts.length !== 3) return false

  const [version, expRaw, sig] = parts
  if (version !== 'v1' || !expRaw || !sig) return false

  const exp = Number(expRaw)
  if (!Number.isFinite(exp) || exp <= now) return false

  const expected = sign(`${version}.${expRaw}`, secret)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false

  return timingSafeEqual(a, b)
}

const cookieOptions = (event: H3Event) => ({
  httpOnly: true,
  path: '/',
  sameSite: 'lax' as const,
  secure: getRequestProtocol(event, { xForwardedProto: true }) === 'https',
  maxAge: Math.floor(TOKEN_TTL_MS / 1000)
})

export const setAdminCookie = (event: H3Event) => {
  const secret = sessionSecret()

  if (!secret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Admin credentials are not configured'
    })
  }

  setCookie(event, ADMIN_COOKIE, createAdminToken(secret), cookieOptions(event))
}

export const clearAdminCookie = (event: H3Event) => {
  deleteCookie(event, ADMIN_COOKIE, cookieOptions(event))
}

export const isAdmin = (event: H3Event) =>
  isValidAdminToken(getCookie(event, ADMIN_COOKIE) || '', sessionSecret())

export const requireAdmin = (event: H3Event) => {
  if (!isAdmin(event)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
}
