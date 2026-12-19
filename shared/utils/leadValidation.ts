// Shared by the contact API and both lead forms so the rules cannot drift.

export const LEAD_ERROR = {
  name: 'invalid_name',
  phone: 'invalid_phone',
  email: 'invalid_email',
  message: 'invalid_message',
  area: 'invalid_area',
  consent: 'consent_required',
  rateLimited: 'rate_limited'
} as const

export type LeadErrorCode = (typeof LEAD_ERROR)[keyof typeof LEAD_ERROR]

export type LeadField = 'name' | 'phone' | 'email' | 'message' | 'area' | 'consent'

export type LeadKind = 'contact' | 'estimate' | 'home'

export type LeadFieldError = {
  code: Exclude<LeadErrorCode, 'rate_limited'>
  field: LeadField
}

export type LeadInput = {
  name?: unknown
  email?: unknown
  phone?: unknown
  message?: unknown
  area?: unknown
  package?: unknown
  consent?: unknown
}

const NAME_MAX = 120
const EMAIL_MAX = 254
const PHONE_MAX = 40
const MESSAGE_MAX = 5000
const PACKAGE_MAX = 120
const AREA_MAX = 100000

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const PHONE_RE = /^\+?[0-9 ()-]+$/
const NAME_LETTER_RE = /\p{L}/u
const AREA_RE = /^\d+(?:[.,]\d{1,2})?$/

const FIELD_ERROR_CODES = new Set<LeadErrorCode>([
  LEAD_ERROR.name,
  LEAD_ERROR.phone,
  LEAD_ERROR.email,
  LEAD_ERROR.message,
  LEAD_ERROR.area,
  LEAD_ERROR.consent
])

const LEAD_FIELDS = new Set<LeadField>(['name', 'phone', 'email', 'message', 'area', 'consent'])

const STATUS_MESSAGE: Record<LeadErrorCode, string> = {
  invalid_name: 'Invalid name',
  invalid_phone: 'Invalid phone',
  invalid_email: 'Invalid email',
  invalid_message: 'Invalid message',
  invalid_area: 'Invalid area',
  consent_required: 'Consent is required',
  rate_limited: 'Too many requests'
}

export const leadErrorStatusMessage = (code: LeadErrorCode) => STATUS_MESSAGE[code]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object'

const trimmed = (value: unknown, max: number): { ok: true, value: string } | { ok: false } => {
  if (value == null) return { ok: true, value: '' }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return trimmed(String(value), max)
  }
  if (typeof value !== 'string') return { ok: false }

  const text = value.trim()
  if (text.length > max) return { ok: false }

  return { ok: true, value: text }
}

export const digitCount = (value: string) => value.replace(/\D/g, '').length

export const isValidName = (value: string) =>
  value.length > 0 && value.length <= NAME_MAX && NAME_LETTER_RE.test(value)

export const isValidEmail = (value: string) =>
  value.length > 0 && value.length <= EMAIL_MAX && EMAIL_RE.test(value)

export const isValidPhone = (value: string) => {
  if (!value || value.length > PHONE_MAX || !PHONE_RE.test(value)) return false

  const digits = digitCount(value)
  return digits >= 7 && digits <= 15
}

export const isValidMessage = (value: string) =>
  value.length > 0 && value.length <= MESSAGE_MAX

export const parseArea = (value: unknown): { ok: true, value: string } | { ok: false } => {
  const area = trimmed(value, 12)
  if (!area.ok) return { ok: false }
  if (!area.value) return { ok: true, value: '' }
  if (!AREA_RE.test(area.value)) return { ok: false }

  const numeric = Number(area.value.replace(',', '.'))
  if (!Number.isFinite(numeric) || numeric <= 0 || numeric > AREA_MAX) return { ok: false }

  return { ok: true, value: area.value.replace(',', '.') }
}

export const readPackageName = (value: unknown) => {
  const pack = trimmed(value, PACKAGE_MAX)
  return pack.ok ? pack.value : ''
}

/**
 * The contact page asks for email and a project note.
 * The estimate modal asks for a phone number.
 * The homepage form asks for a phone number and optional area.
 */
export const leadKindFromBody = (body: Record<string, unknown>): LeadKind => {
  if ('email' in body) return 'contact'
  if ('area' in body) return 'home'
  return 'estimate'
}

export const leadFieldErrors = (input: LeadInput, kind: LeadKind): LeadFieldError[] => {
  const errors: LeadFieldError[] = []

  const name = trimmed(input.name, NAME_MAX)
  if (!name.ok || !isValidName(name.value)) {
    errors.push({ code: LEAD_ERROR.name, field: 'name' })
  }

  const email = trimmed(input.email, EMAIL_MAX)
  const phone = trimmed(input.phone, PHONE_MAX)
  const message = trimmed(input.message, MESSAGE_MAX)
  const area = parseArea(input.area)

  if (kind === 'contact') {
    if (!email.ok || !isValidEmail(email.value)) {
      errors.push({ code: LEAD_ERROR.email, field: 'email' })
    }

    if (!phone.ok || (phone.value && !isValidPhone(phone.value))) {
      errors.push({ code: LEAD_ERROR.phone, field: 'phone' })
    }

    if (!message.ok || !isValidMessage(message.value)) {
      errors.push({ code: LEAD_ERROR.message, field: 'message' })
    }
  } else {
    if (!phone.ok || !isValidPhone(phone.value)) {
      errors.push({ code: LEAD_ERROR.phone, field: 'phone' })
    }

    if (!email.ok || (email.value && !isValidEmail(email.value))) {
      errors.push({ code: LEAD_ERROR.email, field: 'email' })
    }

    if (!message.ok) {
      errors.push({ code: LEAD_ERROR.message, field: 'message' })
    }

    if (kind === 'home' && (!area.ok || !area.value)) {
      errors.push({ code: LEAD_ERROR.area, field: 'area' })
    } else if (!area.ok) {
      errors.push({ code: LEAD_ERROR.area, field: 'area' })
    }
  }

  if (input.consent !== true) {
    errors.push({ code: LEAD_ERROR.consent, field: 'consent' })
  }

  return errors
}

const isLeadField = (value: unknown): value is LeadField =>
  typeof value === 'string' && LEAD_FIELDS.has(value as LeadField)

const isFieldErrorCode = (value: string): value is LeadFieldError['code'] =>
  FIELD_ERROR_CODES.has(value as LeadErrorCode)

export const readLeadFetchError = (
  error: unknown
): { code: LeadErrorCode, field: LeadField | null } | null => {
  if (!isRecord(error)) return null

  const status = typeof error.statusCode === 'number'
    ? error.statusCode
    : typeof error.status === 'number'
      ? error.status
      : undefined

  const body = isRecord(error.data) ? error.data : undefined
  const payload = body && isRecord(body.data) ? body.data : body
  const code = payload && typeof payload.code === 'string' ? payload.code : undefined
  const field = payload && isLeadField(payload.field) ? payload.field : null

  if (status === 429 || code === LEAD_ERROR.rateLimited) {
    return { code: LEAD_ERROR.rateLimited, field: null }
  }

  if (code && isFieldErrorCode(code)) {
    return { code, field }
  }

  return null
}

export const composeLeadMessage = (input: {
  message?: string
  area?: string
  packageName?: string
}) => {
  const parts: string[] = []
  if (input.message) parts.push(input.message)
  if (input.packageName) parts.push(`Package: ${input.packageName}`)
  if (input.area) parts.push(`Area: ${input.area} m²`)
  return parts.join('\n')
}
