import { listAdminPricingExamples } from '../../../utils/pricingExamples'

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  return listAdminPricingExamples()
})
