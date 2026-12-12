import { getSiteOrigin } from '~~/server/utils/siteOrigin'

export default defineEventHandler((event) => {
  const origin = getSiteOrigin(event)

  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')

  return [
    'User-Agent: *',
    'Allow: /',
    'Disallow: /admin',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n')
})
