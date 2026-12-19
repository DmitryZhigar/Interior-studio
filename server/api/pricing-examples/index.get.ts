import { publicPricingExampleMap } from '../../utils/pricingExamples'

export default defineEventHandler(async () => {
  try {
    return await publicPricingExampleMap()
  } catch {
    return {
      basic: null,
      '3d-axo': null,
      full: null,
      maximum: null
    }
  }
})
