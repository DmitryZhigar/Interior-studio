import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const body = await readBody(event)
  const projectId = Number(getRouterParam(event, 'id'))
  const url = String(body?.url ?? '').trim()

  if (!Number.isInteger(projectId) || projectId <= 0 || !url) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Image url is required'
    })
  }

  const requested = Number(body?.sortOrder)
  const sortOrder = Number.isInteger(requested)
    ? requested
    : ((await prisma.projectImage.aggregate({
        where: { projectId },
        _max: { sortOrder: true }
      }))._max.sortOrder ?? -1) + 1

  return prisma.projectImage.create({
    data: {
      url,
      projectId,
      sortOrder
    }
  })
})
