import type { MaybeRefOrGetter } from 'vue'

export type PageSeoOverride = {
  title?: string
  description?: string
  image?: string
  type?: 'website' | 'article'
}

export const useSiteOrigin = () => {
  const config = useRuntimeConfig()
  const requestUrl = useRequestURL()

  return computed(() => {
    const configured = String(config.public.siteUrl || '').trim().replace(/\/$/, '')
    return configured || requestUrl.origin
  })
}

export const toAbsoluteUrl = (origin: string, value: string) => {
  if (!value) return origin
  if (/^https?:\/\//i.test(value)) return value
  return `${origin}${value.startsWith('/') ? '' : '/'}${value}`
}

export const clipMetaDescription = (value: string, max = 160) => {
  const plain = value.replace(/\s+/g, ' ').trim()
  if (plain.length <= max) return plain

  const cut = plain.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const base = space > 80 ? cut.slice(0, space) : cut
  return `${base.trimEnd()}…`
}

const useSeoOverrideState = () => useState<PageSeoOverride>('page-seo-override', () => ({}))

/** Page-specific title, description and social image. Cleared when leaving the page. */
export const usePageSeo = (source: MaybeRefOrGetter<PageSeoOverride>) => {
  const state = useSeoOverrideState()

  watch(
    () => ({ ...toValue(source) }),
    (value) => {
      state.value = value
    },
    { immediate: true }
  )

  onBeforeRouteLeave(() => {
    state.value = {}
  })
}

const routeTitle = (path: string, translate: (key: string) => string) => {
  const clean = path.replace(/\/$/, '') || '/'

  if (clean === '/') return translate('meta.home')
  if (clean === '/projects') return translate('meta.projects')
  if (clean === '/studio') return translate('meta.studio')
  if (clean === '/contact') return translate('meta.contact')
  if (clean === '/privacy') return translate('privacy.metaTitle')
  if (clean === '/admin/login') return translate('meta.login')
  if (clean.startsWith('/admin')) return translate('meta.admin')
  return ''
}

export const useDocumentSeo = () => {
  const { t } = useLocale()
  const route = useRoute()
  const origin = useSiteOrigin()
  const override = useSeoOverrideState()

  const canonical = computed(() => {
    const path = route.path || '/'
    const clean = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
    return `${origin.value}${clean || '/'}`
  })

  const isAdmin = computed(() => route.path.startsWith('/admin'))

  const pageTitle = computed(() => override.value.title || routeTitle(route.path, t))

  const description = computed(() => {
    if (override.value.description) return override.value.description
    const clean = route.path.replace(/\/$/, '') || '/'
    if (clean === '/privacy') return t('privacy.metaDescription')
    return t('meta.description')
  })

  const image = computed(() =>
    toAbsoluteUrl(origin.value, override.value.image || '/images/home-interior-hero.webp')
  )

  const socialTitle = computed(() =>
    pageTitle.value ? `${pageTitle.value} — ${t('meta.siteName')}` : t('meta.siteName')
  )

  useHead(() => {
    const head: {
      titleTemplate: (title?: string) => string
      title?: string
      link: { rel: string, href: string, key: string }[]
    } = {
      titleTemplate: (title?: string) => (title ? `${title} — ${t('meta.siteName')}` : t('meta.siteName')),
      link: [
        { rel: 'canonical', href: canonical.value, key: 'canonical' }
      ]
    }

    // Admin screens set a more specific document title themselves.
    if (!isAdmin.value && pageTitle.value) {
      head.title = pageTitle.value
    }

    return head
  })

  useSeoMeta({
    description,
    ogTitle: socialTitle,
    ogDescription: description,
    ogImage: image,
    ogType: () => override.value.type || 'website',
    ogUrl: canonical,
    ogSiteName: () => t('meta.siteName'),
    twitterCard: 'summary_large_image',
    twitterTitle: socialTitle,
    twitterDescription: description,
    twitterImage: image
  })
}

const GA_ID = /^(?:G-[A-Z0-9]+|UA-\d+-\d+)$/
const PLAUSIBLE_DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i

/** Inject analytics only when the matching public env var is set and well-formed. */
export const useOptionalAnalytics = () => {
  const config = useRuntimeConfig()
  const route = useRoute()
  const gaId = GA_ID.test(String(config.public.gaId || '')) ? String(config.public.gaId) : ''
  const domain = PLAUSIBLE_DOMAIN.test(String(config.public.plausibleDomain || ''))
    ? String(config.public.plausibleDomain)
    : ''

  useHead(() => {
    if (route.path.startsWith('/admin') || (!gaId && !domain)) {
      return {}
    }

    const script: Record<string, unknown>[] = []

    if (gaId) {
      script.push({
        key: 'ga-src',
        src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
        async: true
      })
      script.push({
        key: 'ga-init',
        innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`
      })
    }

    if (domain) {
      script.push({
        key: 'plausible',
        src: 'https://plausible.io/js/script.js',
        defer: true,
        'data-domain': domain
      })
    }

    return { script }
  })
}
