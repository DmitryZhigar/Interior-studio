import prisma from './prisma'
import { projectImageOrderBy, projectListOrderBy } from './projectOrder'

export const MAX_HERO_SLIDES = 8

export const listHeroSlides = (onlyActive: boolean) =>
  prisma.heroSlide.findMany({
    where: onlyActive ? { active: true } : undefined,
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
    include: {
      project: {
        select: { id: true, slug: true, title: true, translations: true, coverImage: true, category: true, published: true }
      }
    }
  })

// Admin view: the configuration plus every project's pickable images (cover + gallery).
export const adminHeroSlidesPayload = async () => {
  const [slides, projects] = await Promise.all([
    listHeroSlides(false),
    prisma.project.findMany({
      orderBy: projectListOrderBy,
      select: {
        id: true,
        slug: true,
        title: true,
        translations: true,
        coverImage: true,
        category: true,
        images: { select: { id: true, url: true }, orderBy: projectImageOrderBy }
      }
    })
  ])

  return { max: MAX_HERO_SLIDES, slides, projects }
}
