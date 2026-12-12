import type { H3Event } from 'h3'
import { LEAD_ERROR } from '../../shared/utils/leadValidation'

type Bucket = { count: number, resetAt: number }

const buckets = new Map<string, Bucket>()

const prune = (now: number) => {
  if (buckets.size < 5000) return

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

/**
 * In-memory fixed window. One process only — enough to stop a spam burst
 * against a single studio site, not a multi-instance global limit.
 */
export const assertRateLimit = (event: H3Event, scope: string, limit: number, windowMs: number) => {
  const now = Date.now()
  prune(now)

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${scope}:${ip}`
  const current = buckets.get(key)

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return
  }

  current.count += 1

  if (current.count > limit) {
    setHeader(event, 'Retry-After', String(Math.max(1, Math.ceil((current.resetAt - now) / 1000))))
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests',
      data: {
        code: LEAD_ERROR.rateLimited,
        field: null
      }
    })
  }
}
