import { reactive, ref } from 'vue'
import {
  leadFieldErrors,
  readLeadFetchError,
  type LeadField,
  type LeadInput,
  type LeadKind
} from '~~/shared/utils/leadValidation'

const fieldsFor = (kind: LeadKind): LeadField[] => {
  if (kind === 'estimate') return ['name', 'phone', 'consent']
  if (kind === 'home') return ['name', 'phone', 'area', 'consent']
  return ['name', 'email', 'message', 'consent']
}

export const useLeadForm = (kind: LeadKind) => {
  const { t } = useLocale()

  const fieldErrors = reactive<Record<LeadField, string>>({
    name: '',
    phone: '',
    email: '',
    message: '',
    area: '',
    consent: ''
  })

  const formError = ref('')

  const clearField = (field: LeadField) => {
    fieldErrors[field] = ''
  }

  const clearAll = () => {
    (Object.keys(fieldErrors) as LeadField[]).forEach((field) => {
      fieldErrors[field] = ''
    })
    formError.value = ''
  }

  const messageFor = (code: string) => t(`leadForm.${code}`)

  const showFieldErrors = (errors: { code: string, field: LeadField | null }[]) => {
    clearAll()

    const visible = new Set(fieldsFor(kind))

    for (const error of errors) {
      const message = messageFor(error.code)

      if (error.field && visible.has(error.field)) {
        fieldErrors[error.field] = message
      } else {
        formError.value = message
      }
    }
  }

  const validate = (input: LeadInput) => {
    const errors = leadFieldErrors(input, kind)
    showFieldErrors(errors)
    return errors.length === 0
  }

  const applyServerError = (error: unknown) => {
    const parsed = readLeadFetchError(error)

    if (!parsed) {
      clearAll()
      formError.value = t(kind === 'contact' ? 'contact.error' : 'estimate.error')
      return
    }

    if (parsed.code === 'rate_limited') {
      clearAll()
      formError.value = t('leadForm.rate_limited')
      return
    }

    showFieldErrors([parsed])
  }

  return {
    fieldErrors,
    formError,
    clearField,
    clearAll,
    validate,
    applyServerError
  }
}
