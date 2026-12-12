import prisma from '~~/server/utils/prisma'
import { projectImageOrderBy } from '~~/server/utils/projectOrder'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: projectImageOrderBy }
    }
  })

  if (project && !project.published && !isAdmin(event)) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  return project
})
