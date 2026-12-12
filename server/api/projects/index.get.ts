import prisma from '../../utils/prisma'
import { projectListOrderBy } from '../../utils/projectOrder'

export default defineEventHandler(async () => {
  const projects = await prisma.project.findMany({
    orderBy: projectListOrderBy,
    include: {
      category: true,
      _count: { select: { images: true } }
    }
  })

  return projects
})
