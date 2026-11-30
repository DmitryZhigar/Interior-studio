import { timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

/**
 * Server-side guard for admin write endpoints: the `admin-auth` cookie set by
 * /api/login must equal the configured session secret.
 */
export const requireAdmin = (event: H3Event) => {
  const config = useRuntimeConfig()
  const secret = String(process.env.ADMIN_SESSION_SECRET || config.adminSessionSecret || '')
  const cookie = String(getCookie(event, 'admin-auth') || '')

  const a = Buffer.from(cookie)
  const b = Buffer.from(secret)

  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
}
