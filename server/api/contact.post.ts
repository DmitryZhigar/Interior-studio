import { Resend } from 'resend'
import prisma from '../utils/prisma'

const defaultContactToEmail = 'sgrigorev353@gmail.com'

const NAME_MAX = 120
const EMAIL_MAX = 254
const PHONE_MAX = 40
const MESSAGE_MAX = 5000

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,}$/

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const readText = (value: unknown, field: string, max: number) => {
  if (value == null) return ''

  if (typeof value !== 'string') {
    throw createError({ statusCode: 400, statusMessage: `Invalid ${field}` })
  }

  const trimmed = value.trim()

  if (trimmed.length > max) {
    throw createError({ statusCode: 400, statusMessage: `${field} is too long` })
  }

  return trimmed
}

const digitCount = (value: string) => value.replace(/\D/g, '').length

export default defineEventHandler(async (event) => {
  // 5 submissions per minute per IP — stops a burst without blocking a person fixing a typo.
  assertRateLimit(event, 'contact', 5, 60_000)

  const body = await readBody(event)

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  }

  if (body.consent !== true) {
    throw createError({ statusCode: 400, statusMessage: 'Consent is required' })
  }

  const name = readText(body.name, 'name', NAME_MAX)
  const email = readText(body.email, 'email', EMAIL_MAX)
  const phone = readText(body.phone, 'phone', PHONE_MAX)
  const message = readText(body.message, 'message', MESSAGE_MAX)

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Name is required' })
  }

  if (!email && !phone) {
    throw createError({ statusCode: 400, statusMessage: 'Email or phone is required' })
  }

  if (email && !EMAIL_RE.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid email' })
  }

  if (phone && (!PHONE_RE.test(phone) || digitCount(phone) < 7 || digitCount(phone) > 15)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid phone' })
  }

  const lead = await prisma.lead.create({
    data: {
      name,
      email: email || null,
      phone: phone || null,
      message,
      status: 'new',
      emailStatus: 'pending'
    }
  })

  const config = useRuntimeConfig()
  const resendApiKey = process.env.RESEND_API_KEY || config.resendApiKey
  const resendFromEmail =
    process.env.RESEND_FROM_EMAIL ||
    config.resendFromEmail ||
    'onboarding@resend.dev'
  const contactToEmail =
    process.env.CONTACT_TO_EMAIL ||
    config.contactToEmail ||
    defaultContactToEmail

  let emailStatus = 'skipped'
  let emailError: string | null = 'Email provider is not configured'

  if (!resendApiKey) {
    console.error('Contact lead saved but email was not sent: email provider is not configured', { leadId: lead.id })
  } else {
    try {
      const resend = new Resend(resendApiKey)
      const result = await resend.emails.send({
        from: resendFromEmail,
        to: contactToEmail,
        subject: `New request from ${name}`,
        replyTo: email || undefined,
        html: `
          <h1>New Contact Request</h1>
          <p><b>Name:</b> ${escapeHtml(name)}</p>
          ${email ? `<p><b>Email:</b> ${escapeHtml(email)}</p>` : ''}
          ${phone ? `<p><b>Phone:</b> ${escapeHtml(phone)}</p>` : ''}
          ${message ? `<p><b>Message:</b> ${escapeHtml(message)}</p>` : ''}
        `
      })

      if (result.error) {
        emailStatus = 'failed'
        emailError = result.error.message || 'Failed to send email'
        console.error('Failed to send contact email', { leadId: lead.id, error: result.error })
      } else {
        emailStatus = 'sent'
        emailError = null
      }
    } catch (error) {
      emailStatus = 'failed'
      emailError = error instanceof Error ? error.message : 'Failed to send email'
      console.error('Failed to send contact email', { leadId: lead.id, error })
    }
  }

  try {
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        emailStatus,
        emailError: emailError ? emailError.slice(0, 500) : null
      }
    })
  } catch (error) {
    console.error('Lead was saved but delivery status could not be updated', {
      leadId: lead.id,
      message: error instanceof Error ? error.message : String(error)
    })
  }

  return {
    success: true
  }
})
