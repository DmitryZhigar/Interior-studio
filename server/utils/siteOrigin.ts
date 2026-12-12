import type { H3Event } from 'h3'

/** Configured public origin, or the origin of the current request. */
export const getSiteOrigin = (event: H3Event) => {
  const config = useRuntimeConfig(event)
  const configured = String(config.public.siteUrl || '').trim().replace(/\/$/, '')

  if (configured) return configured

  return getRequestURL(event).origin
}

export const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
