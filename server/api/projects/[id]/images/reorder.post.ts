import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const projectId = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid project id'
    })
  }

  const body = await readBody(event)
  const orderedIds = Array.isArray(body?.orderedIds)
    ? body.orderedIds.map((id: unknown) => Number(id))
    : []

  if (!orderedIds.length || orderedIds.some((id: number) => !Number.isInteger(id) || id <= 0)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'orderedIds must be positive integers'
    })
  }

  const unique = new Set(orderedIds)

  if (unique.size !== orderedIds.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'orderedIds must be unique'
    })
  }

  const images = await prisma.projectImage.findMany({
    where: { projectId },
    select: { id: true }
  })

  if (!images.length || images.length !== orderedIds.length || images.some(image => !unique.has(image.id))) {
    throw createError({
      statusCode: 400,
      statusMessage: 'orderedIds must list every gallery image'
    })
  }

  await prisma.$transaction(
    orderedIds.map((id: number, sortOrder: number) =>
      prisma.projectImage.update({
        where: { id },
        data: { sortOrder }
      })
    )
  )

  return { ok: true }
})
