import prisma from '../../../utils/prisma'
import {
  MAX_PDF_BODY_BYTES,
  MAX_PDF_BYTES,
  adminExampleStatus,
  getPrismaErrorCode,
  isPdfMagic,
  normalizeExternalPdfUrl,
  requirePricingTier,
  sanitizePdfFileName
} from '../../../utils/pricingExamples'

const pdfTooLargeError = () =>
  createError({
    statusCode: 413,
    statusMessage: 'File exceeds the 25 MB limit'
  })

const pdfTypeError = () =>
  createError({
    statusCode: 400,
    statusMessage: 'Only PDF files are allowed'
  })

const saveUpload = async (event: any, tier: ReturnType<typeof requirePricingTier>) => {
  const contentLengthHeader = getRequestHeader(event, 'content-length')
  const contentLength = Number(contentLengthHeader || '')

  if (contentLengthHeader && Number.isFinite(contentLength) && contentLength > MAX_PDF_BODY_BYTES) {
    throw pdfTooLargeError()
  }

  const formData = await readMultipartFormData(event)

  if (!formData) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No file uploaded'
    })
  }

  const urlPart = formData.find(part => part.name === 'externalUrl' && part.data?.length)
  const file = formData.find(part => part.name === 'file' && part.data?.length)

  if (!file && urlPart) {
    const externalUrl = normalizeExternalPdfUrl(Buffer.from(urlPart.data).toString('utf8'))
    return saveExternalUrl(tier, externalUrl)
  }

  if (!file || !file.filename || !file.data?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid file'
    })
  }

  if (file.data.length > MAX_PDF_BYTES) {
    throw pdfTooLargeError()
  }

  const mime = String(file.type || '').toLowerCase().split(';')[0]!.trim()
  const fileName = sanitizePdfFileName(file.filename)
  const looksPdfName = fileName.toLowerCase().endsWith('.pdf')
  const looksPdfMime = !mime || mime === 'application/pdf' || mime === 'application/x-pdf' || mime === 'application/octet-stream'

  if (!looksPdfName || !looksPdfMime || !isPdfMagic(file.data)) {
    throw pdfTypeError()
  }

  const data = Buffer.from(file.data)

  try {
    const row = await prisma.pricingExample.upsert({
      where: { tier },
      create: {
        tier,
        mode: 'upload',
        fileName,
        mimeType: 'application/pdf',
        fileData: data,
        fileSize: data.length,
        externalUrl: null
      },
      update: {
        mode: 'upload',
        fileName,
        mimeType: 'application/pdf',
        fileData: data,
        fileSize: data.length,
        externalUrl: null
      }
    })

    return adminExampleStatus(tier, row)
  } catch (error) {
    throw storeError(error)
  }
}

const saveExternalUrl = async (tier: ReturnType<typeof requirePricingTier>, externalUrl: string) => {
  try {
    const row = await prisma.pricingExample.upsert({
      where: { tier },
      create: {
        tier,
        mode: 'url',
        fileName: null,
        mimeType: null,
        fileData: null,
        fileSize: null,
        externalUrl
      },
      update: {
        mode: 'url',
        fileName: null,
        mimeType: null,
        fileData: null,
        fileSize: null,
        externalUrl
      }
    })

    return adminExampleStatus(tier, row)
  } catch (error) {
    throw storeError(error)
  }
}

const storeError = (error: unknown) => {
  const code = getPrismaErrorCode(error)

  console.error('Failed to store pricing example', {
    code,
    message: error instanceof Error ? error.message : String(error)
  })

  if (code === 'P2021' || code === 'P2022') {
    return createError({
      statusCode: 500,
      statusMessage: 'Database migration is not applied'
    })
  }

  if (code === 'P1000' || code === 'P1001' || code === 'P1003') {
    return createError({
      statusCode: 500,
      statusMessage: 'Database connection is not configured'
    })
  }

  return createError({
    statusCode: 500,
    statusMessage: 'Failed to store pricing example'
  })
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const tier = requirePricingTier(getRouterParam(event, 'tier'))
  const contentType = String(getRequestHeader(event, 'content-type') || '').toLowerCase()

  if (contentType.includes('multipart/form-data')) {
    return saveUpload(event, tier)
  }

  const body = await readBody(event)
  const externalUrl = normalizeExternalPdfUrl(String(body?.externalUrl || ''))
  return saveExternalUrl(tier, externalUrl)
})
