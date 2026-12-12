import { defineEventHandler, readBody } from 'h3'
import prisma from '~~/server/utils/prisma'
import { parseFeatured, parsePublished, parseSortOrder } from '~~/server/utils/projectOrder'
import { sanitizeTranslations } from '~~/server/utils/translations'

const parseCategoryId = (value: unknown) => {
  const categoryId = Number(value)

  return Number.isInteger(categoryId) && categoryId > 0
    ? categoryId
    : null
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)


  const id = Number(event.context.params?.id)

  const body = await readBody(event)
  const featured = parseFeatured(body.featured)
  const published = parsePublished(body.published)
  const sortOrder = parseSortOrder(body.sortOrder)

  const project = await prisma.project.update({
    where: {
      id
    },
    data: {

      title: body.title,

      slug: body.slug,

      description: body.description,

      coverImage: body.coverImage,

      translations: sanitizeTranslations(body.translations, ['title', 'description']),

      categoryId: parseCategoryId(body.categoryId),

      ...(featured === null ? {} : { featured }),

      ...(published === null ? {} : { published }),

      ...(sortOrder === null ? {} : { sortOrder })

    }
  })

  await prisma.projectImage.deleteMany({
    where: {
      projectId: id
    }
  })

  if (body.galleryImages?.length) {

    await prisma.projectImage.createMany({
      data: body.galleryImages.map((url: string, index: number) => ({
        url,
        projectId: id,
        sortOrder: index
      }))
    })

  }

  return project

})
