import prisma from '../../../utils/prisma'
import { projectImageOrderBy } from '../../../utils/projectOrder'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: projectImageOrderBy }
    }
  })

  if (!project || (!project.published && !isAdmin(event))) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  return project
})
