import prisma from '../../utils/prisma'
import { projectListOrderBy } from '../../utils/projectOrder'

export default defineEventHandler(async (event) => {
  // Admin lists pass includeDrafts=1. Anyone else only receives published work.
  const includeDrafts = getQuery(event).includeDrafts === '1' && isAdmin(event)

  return prisma.project.findMany({
    where: includeDrafts ? undefined : { published: true },
    orderBy: projectListOrderBy,
    include: {
      category: true,
      _count: { select: { images: true } }
    }
  })
})
