import { computed, watch } from 'vue'
import en from '~/locales/en'
import ru from '~/locales/ru'
import he from '~/locales/he'
import ka from '~/locales/ka'

export type LocaleCode = 'he' | 'ru' | 'ka' | 'en'

type LocaleMeta = {
  code: LocaleCode
  label: string
  name: string
  htmlLang: string
  dir: 'ltr' | 'rtl'
  flagClass: string
}

type TranslationTree = Record<string, string | TranslationTree>

const fallbackLocale: LocaleCode = 'ru'

// Studio phone (set on main in 48e6823). The tel: link is derived from it so the two never drift apart.
const studioPhone = '+995 599 00 44 76'

const locales: LocaleMeta[] = [
  {
    code: 'he',
    label: 'HE',
    name: 'עברית',
    htmlLang: 'he',
    dir: 'rtl',
    flagClass: 'flag-he'
  },
  {
    code: 'ru',
    label: 'RU',
    name: 'Русский',
    htmlLang: 'ru',
    dir: 'ltr',
    flagClass: 'flag-ru'
  },
  {
    code: 'ka',
    label: 'KA',
    name: 'ქართული',
    htmlLang: 'ka',
    dir: 'ltr',
    flagClass: 'flag-ka'
  },
  {
    code: 'en',
    label: 'EN',
    name: 'English',
    htmlLang: 'en',
    dir: 'ltr',
    flagClass: 'flag-en'
  }
]

// Full dictionaries live in app/locales/*.ts (one file per language, identical key structure).
const translations: Record<LocaleCode, TranslationTree> = { en, ru, he, ka }

const isLocaleCode = (value: unknown): value is LocaleCode =>
  typeof value === 'string' && locales.some(locale => locale.code === value)

const readTranslation = (tree: TranslationTree, path: string) => {
  const value = path.split('.').reduce<string | TranslationTree | undefined>((branch, part) => {
    if (!branch || typeof branch === 'string') {
      return undefined
    }

    return branch[part]
  }, tree)

  return typeof value === 'string' ? value : undefined
}

export const useLocale = () => {
  const localeCookie = useCookie<LocaleCode>('locale', {
    default: () => fallbackLocale,
    sameSite: 'lax'
  })

  const cookieLocale = isLocaleCode(localeCookie.value)
    ? localeCookie.value
    : fallbackLocale

  const locale = useState<LocaleCode>('locale', () => cookieLocale)

  if (!isLocaleCode(locale.value)) {
    locale.value = fallbackLocale
  }

  if (import.meta.server && locale.value !== cookieLocale) {
    locale.value = cookieLocale
  }

  const currentLocale = computed(() =>
    locales.find(item => item.code === locale.value) ?? locales.find(item => item.code === fallbackLocale)!
  )

  const setLocale = (value: LocaleCode) => {
    locale.value = value
    localeCookie.value = value
  }

  // t('admin.deleteProjectMessage', { name: 'Villa' }) replaces {name} placeholders.
  const t = (path: string, params?: Record<string, string | number>) => {
    const value =
      readTranslation(translations[locale.value], path) ??
      readTranslation(translations[fallbackLocale], path) ??
      path

    return params
      ? value.replace(/\{(\w+)\}/g, (match, key) => (key in params ? String(params[key]) : match))
      : value
  }

  // Category names come from the DB (single language). Known categories are mapped
  // by slug (or by their English seed name) to the dictionary; unknown ones fall back to the DB name.
  const categoryName = (category?: { name?: string | null, slug?: string | null } | null) => {
    if (!category) return ''
    const keys = [category.slug, category.name?.trim().toLowerCase().replace(/\s+/g, '-')]
    for (const key of keys) {
      if (!key) continue
      const value = readTranslation(translations[locale.value], `categories.${key}`)
      if (value) return value
    }
    return category.name ?? ''
  }

  watch(locale, value => {
    localeCookie.value = isLocaleCode(value) ? value : fallbackLocale
  })

  return {
    locale,
    locales,
    currentLocale,
    setLocale,
    t,
    categoryName,
    phoneNumber: studioPhone,
    phoneHref: `tel:${studioPhone.replace(/\s+/g, '')}`
  }
}
