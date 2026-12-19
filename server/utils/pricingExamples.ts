import prisma from './prisma'

export const PRICING_TIERS = ['basic', '3d-axo', 'full', 'maximum'] as const

export type PricingTier = (typeof PRICING_TIERS)[number]

export const MAX_PDF_BYTES = 25 * 1024 * 1024
export const MAX_PDF_BODY_BYTES = MAX_PDF_BYTES + 1024 * 1024

const TIER_SET = new Set<string>(PRICING_TIERS)

export const isPricingTier = (value: string): value is PricingTier =>
  TIER_SET.has(value)

export const requirePricingTier = (value: string | undefined): PricingTier => {
  const tier = String(value || '').trim()

  if (!isPricingTier(tier)) {
    throw createError({ statusCode: 404, statusMessage: 'Unknown pricing tier' })
  }

  return tier
}

export const uploadedPdfPath = (tier: PricingTier) =>
  `/api/pricing-examples/${tier}/pdf`

export const getPrismaErrorCode = (error: unknown) =>
  typeof error === 'object' && error && 'code' in error
    ? String((error as { code?: string }).code)
    : ''

export const isPdfMagic = (data: Uint8Array) =>
  data.length >= 5 &&
  data[0] === 0x25 && // %
  data[1] === 0x50 && // P
  data[2] === 0x44 && // D
  data[3] === 0x46 && // F
  data[4] === 0x2d // -

export const sanitizePdfFileName = (fileName: string) => {
  const base = fileName
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    ?.replace(/[\u0000-\u001f\u007f]/g, '')
    .trim() || 'example.pdf'

  const withExt = base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`
  return withExt.slice(0, 180)
}

export const asciiPdfFileName = (fileName: string, tier: PricingTier) => {
  const ascii = sanitizePdfFileName(fileName)
    .replace(/[^\x20-\x7E]+/g, '_')
    .replace(/["\\]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')

  if (ascii && ascii.toLowerCase() !== '.pdf' && /[A-Za-z0-9]/.test(ascii)) {
    return ascii.toLowerCase().endsWith('.pdf') ? ascii : `${ascii}.pdf`
  }

  return `pricing-example-${tier}.pdf`
}

export const contentDispositionInline = (fileName: string, tier: PricingTier) => {
  const ascii = asciiPdfFileName(fileName, tier)
  const utf8 = encodeURIComponent(sanitizePdfFileName(fileName)).replace(
    /['()]/g,
    char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  )

  return `inline; filename="${ascii}"; filename*=UTF-8''${utf8}`
}

const driveFileId = (url: URL) => {
  const pathMatch = url.pathname.match(/\/file\/d\/([^/]+)/)
  if (pathMatch?.[1]) return pathMatch[1]

  const id = url.searchParams.get('id')
  if (id) return id

  return ''
}

export const normalizeExternalPdfUrl = (raw: string) => {
  const trimmed = raw.trim()

  if (!trimmed) {
    throw createError({ statusCode: 400, statusMessage: 'External URL is required' })
  }

  if (trimmed.length > 2000) {
    throw createError({ statusCode: 400, statusMessage: 'External URL is too long' })
  }

  let parsed: URL

  try {
    parsed = new URL(trimmed)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'External URL is invalid' })
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw createError({ statusCode: 400, statusMessage: 'External URL must start with http or https' })
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase()

  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const id = driveFileId(parsed)
    if (id) {
      return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`
    }
  }

  return parsed.toString()
}

export type PricingExampleRecord = {
  tier: string
  mode: string
  fileName: string | null
  mimeType: string | null
  fileSize: number | null
  externalUrl: string | null
  updatedAt: Date
}

export const publicPdfUrl = (row: PricingExampleRecord | null | undefined) => {
  if (!row) return null

  if (row.mode === 'url' && row.externalUrl) {
    return row.externalUrl
  }

  if (row.mode === 'upload' && row.fileName && isPricingTier(row.tier)) {
    return uploadedPdfPath(row.tier)
  }

  return null
}

export const adminExampleStatus = (tier: PricingTier, row: PricingExampleRecord | null) => {
  const url = publicPdfUrl(row)

  return {
    tier,
    configured: Boolean(url),
    mode: row?.mode === 'url' || row?.mode === 'upload' ? row.mode : null,
    fileName: row?.mode === 'upload' ? row.fileName : null,
    fileSize: row?.mode === 'upload' ? row.fileSize : null,
    mimeType: row?.mode === 'upload' ? row.mimeType : null,
    externalUrl: row?.mode === 'url' ? row.externalUrl : null,
    url,
    updatedAt: row?.updatedAt?.toISOString() ?? null
  }
}

const exampleSelect = {
  tier: true,
  mode: true,
  fileName: true,
  mimeType: true,
  fileSize: true,
  externalUrl: true,
  updatedAt: true
} as const

export const listPricingExampleRows = async () =>
  prisma.pricingExample.findMany({
    select: exampleSelect
  })

export const findPricingExample = async (tier: PricingTier) =>
  prisma.pricingExample.findUnique({
    where: { tier },
    select: exampleSelect
  })

export const listAdminPricingExamples = async () => {
  const rows = await listPricingExampleRows()
  const byTier = new Map(rows.map(row => [row.tier, row]))

  return PRICING_TIERS.map(tier => adminExampleStatus(tier, byTier.get(tier) ?? null))
}

export const publicPricingExampleMap = async () => {
  const rows = await listPricingExampleRows()
  const byTier = new Map(rows.map(row => [row.tier, row]))
  const result: Record<PricingTier, string | null> = {
    basic: null,
    '3d-axo': null,
    full: null,
    maximum: null
  }

  for (const tier of PRICING_TIERS) {
    result[tier] = publicPdfUrl(byTier.get(tier) ?? null)
  }

  return result
}
