import prisma from '../../../utils/prisma'
import { parseFeatured, parseSortOrder } from '../../../utils/projectOrder'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = Number(event.context.params?.id)

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid project id'
    })
  }

  const body = await readBody(event)
  const featured = parseFeatured(body?.featured)
  const sortOrder = parseSortOrder(body?.sortOrder)
  const data: { featured?: boolean, sortOrder?: number } = {}

  if (featured !== null) data.featured = featured
  if (sortOrder !== null) data.sortOrder = sortOrder

  if (!Object.keys(data).length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Nothing to update'
    })
  }

  try {
    return await prisma.project.update({
      where: { id },
      data
    })
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: string }).code)
      : ''

    if (code === 'P2025') {
      throw createError({
        statusCode: 404,
        statusMessage: 'Project not found'
      })
    }

    throw error
  }
})