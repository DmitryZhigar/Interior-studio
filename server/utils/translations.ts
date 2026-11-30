import { Prisma } from '@prisma/client'

// Locales stored in the "translations" JSON column. Russian is the base (regular columns).
export const TRANSLATION_LOCALES = ['en', 'he', 'ka'] as const

/**
 * Keeps only known locales and fields, trims strings and drops empty values.
 * Returns Prisma.DbNull when nothing is left, so the column is stored as NULL.
 */
export const sanitizeTranslations = (input: unknown, fields: readonly string[]) => {
  if (!input || typeof input !== 'object') {
    return Prisma.DbNull
  }

  const result: Record<string, Record<string, string>> = {}

  for (const locale of TRANSLATION_LOCALES) {
    const source = (input as Record<string, unknown>)[locale]
    if (!source || typeof source !== 'object') continue

    const entry: Record<string, string> = {}
    for (const field of fields) {
      const value = String((source as Record<string, unknown>)[field] ?? '').trim()
      if (value) entry[field] = value
    }

    if (Object.keys(entry).length) result[locale] = entry
  }

  return Object.keys(result).length ? result : Prisma.DbNull
}
