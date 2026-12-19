import prisma from '../../../utils/prisma'
import { getPrismaErrorCode, requirePricingTier } from '../../../utils/pricingExamples'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const tier = requirePricingTier(getRouterParam(event, 'tier'))

  try {
    await prisma.pricingExample.delete({ where: { tier } })
  } catch (error) {
    const code = getPrismaErrorCode(error)

    if (code === 'P2025') {
      return { success: true, tier }
    }

    throw createError({ statusCode: 500, statusMessage: 'Failed to delete pricing example' })
  }

  return { success: true, tier }
})
