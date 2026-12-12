import prisma from '~~/server/utils/prisma'
import { escapeXml, getSiteOrigin } from '~~/server/utils/siteOrigin'

const staticPaths = ['/', '/projects', '/studio', '/contact', '/privacy']

export default defineEventHandler(async (event) => {
  const origin = getSiteOrigin(event)
  const projects = await prisma.project.findMany({
    where: { published: true },
    select: { slug: true, createdAt: true },
    orderBy: { id: 'asc' }
  })

  const urls = [
    ...staticPaths.map(path => ({ loc: `${origin}${path}`, lastmod: '' })),
    ...projects.map(project => ({
      loc: `${origin}/projects/${encodeURIComponent(project.slug)}`,
      lastmod: project.createdAt.toISOString().slice(0, 10)
    }))
  ]

  const body = urls.map((url) => {
    const lastmod = url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : ''
    return `  <url>\n    <loc>${escapeXml(url.loc)}</loc>${lastmod}\n  </url>`
  }).join('\n')

  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
})
