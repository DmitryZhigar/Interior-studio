import prisma from '../../utils/prisma'
import { MAX_HERO_SLIDES, adminHeroSlidesPayload } from '../../utils/heroSlides'
import { projectImageOrderBy } from '../../utils/projectOrder'

const STUDIO_IMAGE = '/images/home-interior-hero.jpg'

type IncomingSlide = { projectId?: unknown, imageUrl?: unknown, active?: unknown }

/**
 * Replace the whole slider configuration.
 * body: { studio: boolean, slides: [{ projectId, imageUrl, active }] } (in display order)
 * Every image must belong to its project (cover or gallery). Empty = default slider.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const body = await readBody(event)
  const incoming: IncomingSlide[] = Array.isArray(body?.slides) ? body.slides : []
  const studio = Boolean(body?.studio)

  if (incoming.length + (studio ? 1 : 0) > MAX_HERO_SLIDES) {
    throw createError({ statusCode: 400, statusMessage: `At most ${MAX_HERO_SLIDES} slides` })
  }

  const ids = [...new Set(incoming.map(slide => Number(slide.projectId)))]
  const projects = await prisma.project.findMany({
    where: { id: { in: ids.filter(id => Number.isInteger(id) && id > 0) } },
    select: { id: true, coverImage: true, images: { select: { url: true }, orderBy: projectImageOrderBy } }
  })
  const allowed = new Map(projects.map(p => [p.id, new Set([p.coverImage, ...p.images.map(i => i.url)])]))

  const rows = incoming.map((slide, index) => {
    const projectId = Number(slide.projectId)
    const imageUrl = String(slide.imageUrl ?? '').trim()

    if (!allowed.get(projectId)?.has(imageUrl)) {
      throw createError({ statusCode: 400, statusMessage: `Slide ${index + 1}: image does not belong to the project` })
    }

    return { projectId, imageUrl, active: slide.active !== false }
  })

  // no project photos chosen = nothing stored = default slider (studio + first projects)
  const data = rows.length
    ? [
        ...(studio ? [{ projectId: null, imageUrl: STUDIO_IMAGE, active: true }] : []),
        ...rows
      ].map((row, position) => ({ ...row, position }))
    : []

  await prisma.$transaction([
    prisma.heroSlide.deleteMany({}),
    ...(data.length ? [prisma.heroSlide.createMany({ data })] : [])
  ])

  return adminHeroSlidesPayload()
})
