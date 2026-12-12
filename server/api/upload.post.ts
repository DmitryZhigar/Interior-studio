import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  compressImageUpload,
  imageTooLargeError,
  imageTypeError,
  isAllowedImageMime,
  MAX_UPLOAD_BODY_BYTES,
  MAX_UPLOAD_BYTES
} from '~~/server/utils/imageUpload'
import {
  ensureUploadsDir,
  sanitizeUploadFileName
} from '~~/server/utils/uploads'
import prisma from '../utils/prisma'

const getPrismaErrorCode = (error: unknown) =>
  typeof error === 'object' && error && 'code' in error
    ? String((error as { code?: string }).code)
    : ''

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const contentLengthHeader = getRequestHeader(event, 'content-length')
  const contentLength = Number(contentLengthHeader || '')

  if (!contentLengthHeader || !Number.isFinite(contentLength) || contentLength <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Content-Length is required'
    })
  }

  if (contentLength > MAX_UPLOAD_BODY_BYTES) {
    throw imageTooLargeError()
  }

  const formData = await readMultipartFormData(event)

  if (!formData) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No file uploaded'
    })
  }

  const file = formData.find(part => part.name === 'file' && part.data?.length) || formData[0]

  if (!file || !file.filename || !file.data?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid file'
    })
  }

  if (file.data.length > MAX_UPLOAD_BYTES) {
    throw imageTooLargeError()
  }

  const mime = String(file.type || '').toLowerCase().split(';')[0]!.trim()

  if (mime && mime !== 'application/octet-stream' && !isAllowedImageMime(mime)) {
    throw imageTypeError()
  }

  const compressed = await compressImageUpload(Buffer.from(file.data))
  const stem = sanitizeUploadFileName(file.filename).replace(/\.[^.]+$/, '').slice(0, 60) || 'image'
  const fileName = `${Date.now()}-${stem}.webp`

  try {
    await prisma.upload.create({
      data: {
        fileName,
        contentType: 'image/webp',
        data: compressed
      }
    })
  } catch (error) {
    const code = getPrismaErrorCode(error)

    console.error('Failed to store uploaded file in database', {
      code,
      message: error instanceof Error ? error.message : String(error)
    })

    if (code === 'P2021' || code === 'P2022') {
      throw createError({
        statusCode: 500,
        statusMessage: 'Database migration is not applied'
      })
    }

    if (code === 'P1000' || code === 'P1001' || code === 'P1003') {
      throw createError({
        statusCode: 500,
        statusMessage: 'Database connection is not configured'
      })
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to store uploaded file'
    })
  }

  try {
    const uploadsDir = await ensureUploadsDir()
    const filePath = join(uploadsDir, fileName)

    await writeFile(filePath, compressed)
  } catch (error) {
    console.warn('Failed to cache uploaded file on disk', {
      message: error instanceof Error ? error.message : String(error)
    })
  }

  return {
    url: `/uploads/${fileName}`
  }
})
