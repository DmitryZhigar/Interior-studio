import prisma from '../../utils/prisma'

/**
 * Replace sortOrder with the given sequence (index 0 is first).
 * Featured flags are left as they are: featured projects still lead the list.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const body = await readBody(event)
  const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds.map((id: unknown) => Number(id)) : []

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

  const existing = await prisma.project.findMany({ select: { id: true } })

  if (existing.length !== orderedIds.length || existing.some(project => !unique.has(project.id))) {
    throw createError({
      statusCode: 400,
      statusMessage: 'orderedIds must include every project'
    })
  }

  await prisma.$transaction(
    orderedIds.map((id: number, sortOrder: number) =>
      prisma.project.update({
        where: { id },
        data: { sortOrder }
      })
    )
  )

  return { ok: true }
})
