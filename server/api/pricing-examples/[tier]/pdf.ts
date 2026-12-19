import prisma from '../../../utils/prisma'
import {
  contentDispositionInline,
  requirePricingTier
} from '../../../utils/pricingExamples'

const sendPdf = (
  event: any,
  fileName: string,
  tier: ReturnType<typeof requirePricingTier>,
  file: Uint8Array
) => {
  const headers = {
    'Content-Type': 'application/pdf',
    'Content-Length': String(file.byteLength),
    'Content-Disposition': contentDispositionInline(fileName, tier),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=300'
  }

  if (getMethod(event) === 'HEAD') {
    event.node.res.writeHead(200, headers)
    event.node.res.end()
    event.handled = true
    return
  }

  for (const [name, value] of Object.entries(headers)) {
    setHeader(event, name, value)
  }

  return file
}

export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method !== 'GET' && method !== 'HEAD') {
    throw createError({
      statusCode: 405,
      statusMessage: 'Method not allowed'
    })
  }

  const tier = requirePricingTier(getRouterParam(event, 'tier'))

  const row = await prisma.pricingExample.findUnique({
    where: { tier }
  })

  if (!row) {
    throw createError({ statusCode: 404, statusMessage: 'PDF example is not configured' })
  }

  if (row.mode === 'url' && row.externalUrl) {
    return sendRedirect(event, row.externalUrl, 302)
  }

  if (row.mode !== 'upload' || !row.fileData?.length) {
    throw createError({ statusCode: 404, statusMessage: 'PDF example is not configured' })
  }

  return sendPdf(event, row.fileName || `pricing-example-${tier}.pdf`, tier, row.fileData)
})
