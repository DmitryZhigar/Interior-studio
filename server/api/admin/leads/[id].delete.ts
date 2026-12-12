import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = Number(event.context.params?.id)

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid lead id' })
  }

  try {
    await prisma.lead.delete({ where: { id } })
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: string }).code)
      : ''

    if (code === 'P2025') {
      throw createError({ statusCode: 404, statusMessage: 'Lead not found' })
    }

    throw createError({ statusCode: 500, statusMessage: 'Failed to delete lead' })
  }

  return { success: true }
})
