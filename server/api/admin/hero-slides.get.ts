import { adminHeroSlidesPayload } from '../../utils/heroSlides'

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  return adminHeroSlidesPayload()
})
