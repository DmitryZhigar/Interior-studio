import sharp from 'sharp'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const MAX_UPLOAD_BODY_BYTES = MAX_UPLOAD_BYTES + 1024 * 1024
export const MAX_UPLOAD_EDGE = 1920
export const WEBP_QUALITY = 82

const allowedMime = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/avif',
  'image/gif'
])

const allowedFormat = new Set(['jpeg', 'png', 'webp', 'avif', 'gif'])

export const imageTypeError = () =>
  createError({
    statusCode: 400,
    statusMessage: 'Only JPEG, PNG, WebP, AVIF and GIF images are allowed'
  })

export const imageTooLargeError = () =>
  createError({
    statusCode: 413,
    statusMessage: 'File exceeds the 10 MB limit'
  })

export const isAllowedImageMime = (mime: string) =>
  allowedMime.has(mime.toLowerCase().split(';')[0]!.trim())

const isClientError = (error: unknown) => {
  if (!error || typeof error !== 'object' || !('statusCode' in error)) return false
  const status = Number((error as { statusCode?: number }).statusCode)
  return status >= 400 && status < 500
}

/**
 * Resize to a max edge of 1920px and store a WebP (~quality 82).
 * Rejects non-images and decompression bombs before they sit in PostgreSQL.
 */
export const compressImageUpload = async (input: Buffer) => {
  if (input.length > MAX_UPLOAD_BYTES) {
    throw imageTooLargeError()
  }

  let format = ''

  try {
    const meta = await sharp(input, {
      failOn: 'error',
      animated: false,
      limitInputPixels: 25_000_000
    }).metadata()
    format = meta.format || ''
  } catch (error) {
    if (isClientError(error)) throw error
    throw imageTypeError()
  }

  if (!allowedFormat.has(format)) {
    throw imageTypeError()
  }

  try {
    return await sharp(input, {
      failOn: 'error',
      animated: false,
      limitInputPixels: 25_000_000
    })
      .rotate()
      .resize({
        width: MAX_UPLOAD_EDGE,
        height: MAX_UPLOAD_EDGE,
        fit: 'inside',
        withoutEnlargement: true
      })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer()
  } catch (error) {
    if (isClientError(error)) throw error
    throw createError({
      statusCode: 400,
      statusMessage: 'Could not process the image'
    })
  }
}
