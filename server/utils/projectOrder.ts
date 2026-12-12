import type { Prisma } from '@prisma/client'

/**
 * Public and admin lists share this order:
 * featured first, then sortOrder (lower first), then fuller galleries,
 * then newest createdAt / id so equal defaults stay deterministic.
 */
export const projectListOrderBy = [
  { featured: 'desc' },
  { sortOrder: 'asc' },
  { images: { _count: 'desc' } },
  { createdAt: 'desc' },
  { id: 'desc' }
] satisfies Prisma.ProjectOrderByWithRelationInput[]

export const parseSortOrder = (value: unknown) => {
  if (value === undefined || value === null || value === '') return null

  const sortOrder = typeof value === 'number' ? value : Number(value)

  if (!Number.isInteger(sortOrder) || sortOrder < -1_000_000 || sortOrder > 1_000_000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Sort order must be a whole number'
    })
  }

  return sortOrder
}

export const projectImageOrderBy = [
  { sortOrder: 'asc' },
  { id: 'asc' }
] satisfies Prisma.ProjectImageOrderByWithRelationInput[]

export const parsePublished = (value: unknown) => {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1') return true
  if (value === 'false' || value === 0 || value === '0') return false

  throw createError({
    statusCode: 400,
    statusMessage: 'Published must be true or false'
  })
}

export const parseFeatured = (value: unknown) => {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1') return true
  if (value === 'false' || value === 0 || value === '0') return false

  throw createError({
    statusCode: 400,
    statusMessage: 'Featured must be true or false'
  })
}
