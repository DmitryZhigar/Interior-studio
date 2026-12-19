import { Resend } from 'resend'
import prisma from '../utils/prisma'
import {
  composeLeadMessage,
  leadErrorStatusMessage,
  leadFieldErrors,
  leadKindFromBody,
  parseArea,
  readPackageName
} from '../../shared/utils/leadValidation'

const defaultContactToEmail = 'sgrigorev353@gmail.com'

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const readOptionalText = (value: unknown) =>
  typeof value === 'string' ? value.trim() : ''

export default defineEventHandler(async (event) => {
  // 5 submissions per minute per IP — stops a burst without blocking a person fixing a typo.
  assertRateLimit(event, 'contact', 5, 60_000)

  const body = await readBody(event)

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  }

  const payload = body as Record<string, unknown>
  const fieldError = leadFieldErrors(payload, leadKindFromBody(payload))[0]

  if (fieldError) {
    throw createError({
      statusCode: 400,
      statusMessage: leadErrorStatusMessage(fieldError.code),
      data: {
        code: fieldError.code,
        field: fieldError.field
      }
    })
  }

  const name = readOptionalText(payload.name)
  const email = readOptionalText(payload.email)
  const phone = readOptionalText(payload.phone)
  const rawMessage = readOptionalText(payload.message)
  const area = parseArea(payload.area)
  const packageName = readPackageName(payload.package)
  const message = composeLeadMessage({
    message: rawMessage,
    area: area.ok ? area.value : '',
    packageName
  })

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
          ${packageName ? `<p><b>Package:</b> ${escapeHtml(packageName)}</p>` : ''}
          ${area.ok && area.value ? `<p><b>Area:</b> ${escapeHtml(area.value)} m²</p>` : ''}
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
