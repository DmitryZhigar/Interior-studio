import { listHeroSlides } from '../utils/heroSlides'

// Public: configured home slider (empty array = use the default slider).
export default defineEventHandler(async () => {
  const slides = await listHeroSlides(true)
  // a project slide whose project is gone is skipped (FK cascade normally removes it)
  return slides.filter(slide => slide.projectId === null || Boolean(slide.project?.published))
})
