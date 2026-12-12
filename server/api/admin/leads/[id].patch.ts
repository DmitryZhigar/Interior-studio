import prisma from '../../../utils/prisma'

const statuses = new Set(['new', 'processed'])

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = Number(event.context.params?.id)

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid lead id' })
  }

  const body = await readBody(event)
  const status = typeof body?.status === 'string' ? body.status : ''

  if (!statuses.has(status)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid lead status' })
  }

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        message: true,
        status: true,
        emailStatus: true,
        createdAt: true
      }
    })

    return lead
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: string }).code)
      : ''

    if (code === 'P2025') {
      throw createError({ statusCode: 404, statusMessage: 'Lead not found' })
    }

    throw createError({ statusCode: 500, statusMessage: 'Failed to update lead' })
  }
})
