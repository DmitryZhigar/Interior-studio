import prisma from '~~/server/utils/prisma'
import { sanitizeTranslations } from '~~/server/utils/translations'

// Update a category's name/description (Russian base) and its EN/HE/KA translations.
// The slug is kept as is so existing links and filters stay stable.
export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = Number(event.context.params?.id)
  const body = await readBody(event)
  const name = String(body.name ?? '').trim()
  const description = String(body.description ?? '').trim()

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category id' })
  }

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Category name is required' })
  }

  return prisma.category.update({
    where: { id },
    data: {
      name,
      description: description || null,
      translations: sanitizeTranslations(body.translations, ['name', 'description'])
    }
  })
})
