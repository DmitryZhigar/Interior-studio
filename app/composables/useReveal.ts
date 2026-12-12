import type { Ref } from 'vue'

/**
 * IntersectionObserver reveal.
 *
 * Elements stay visible in SSR and when JavaScript never runs. On the client,
 * anything already inside or above the viewport is marked revealed immediately
 * so a quick scroll or a slow hydration can never leave it stuck at opacity 0.
 * Only nodes still below the fold receive the pending (hidden) state, and a
 * scroll / resize sweep promotes them as soon as they enter.
 */
export type RevealOptions = {
  /** Animate `[data-reveal]` children instead of the root. */
  stagger?: boolean
  /** Soft upward travel, in pixels. */
  y?: number
  /** Extra delay in seconds, before the stagger slot. */
  delay?: number
}

const PENDING = new Set<HTMLElement>()
const targetsOf = new WeakMap<HTMLElement, HTMLElement[]>()

let observer: IntersectionObserver | null = null
let resizeObserver: ResizeObserver | null = null
let sweepRaf = 0
let ready = false
let reducedMotion = false

const IN_VIEW_RATIO = 0.96

const isHeading = (el: HTMLElement) =>
  el.tagName === 'H1' ||
  el.tagName === 'H2' ||
  el.classList.contains('heading-display') ||
  el.classList.contains('heading-1') ||
  el.classList.contains('heading-2') ||
  el.classList.contains('section-index')

const inOrAbove = (el: HTMLElement) => {
  const rect = el.getBoundingClientRect()
  // Zero-size nodes (not laid out yet) stay visible rather than hidden.
  if (rect.width === 0 && rect.height === 0) return true
  return rect.top <= window.innerHeight * IN_VIEW_RATIO
}

const revealNow = (el: HTMLElement, immediate: boolean) => {
  PENDING.delete(el)
  observer?.unobserve(el)
  if (immediate) el.classList.add('reveal-immediate')
  el.classList.add('is-revealed')
}

const sweep = () => {
  sweepRaf = 0
  if (reducedMotion) {
    for (const el of [...PENDING]) revealNow(el, true)
    return
  }
  for (const el of [...PENDING]) {
    if (inOrAbove(el)) revealNow(el, false)
  }
}

const requestSweep = () => {
  if (!sweepRaf) sweepRaf = requestAnimationFrame(sweep)
}

const ensureRuntime = () => {
  if (!import.meta.client || ready) return
  ready = true

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = mq.matches
  mq.addEventListener('change', () => {
    reducedMotion = mq.matches
    if (reducedMotion) requestSweep()
  })

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        revealNow(entry.target as HTMLElement, false)
      }
    }, {
      root: null,
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.01
    })
  }

  window.addEventListener('scroll', requestSweep, { passive: true })
  window.addEventListener('resize', requestSweep, { passive: true })

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(requestSweep)
    resizeObserver.observe(document.body)
  }

  document.fonts?.ready.then(requestSweep).catch(() => {})
  // Late layout (images, webfonts) can pull a pending node into view without a scroll.
  window.setTimeout(requestSweep, 150)
  window.setTimeout(requestSweep, 700)
}

const arm = (el: HTMLElement, index: number, options: RevealOptions) => {
  if (el.dataset.revealBound === '1') return
  el.dataset.revealBound = '1'

  const heading = isHeading(el)
  const distance = options.y ?? (heading ? 20 : 32)
  const slot = options.stagger ? index % 3 : 0
  const delayMs = Math.round((options.delay ?? 0) * 1000) + slot * 90

  el.style.setProperty('--reveal-y', `${distance}px`)
  el.style.setProperty('--reveal-delay', `${delayMs}ms`)
  if (heading) el.classList.add('reveal-heading')

  if (reducedMotion || !observer || inOrAbove(el)) {
    revealNow(el, true)
    return
  }

  el.classList.add('reveal-pending')
  PENDING.add(el)
  observer.observe(el)
}

export function bindReveal(root: HTMLElement, options: RevealOptions = {}) {
  if (!import.meta.client) return
  ensureRuntime()

  const found = options.stagger
    ? Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    : [root]
  const list = found.length ? found : [root]
  const previous = targetsOf.get(root) ?? []
  const stagger = Boolean(options.stagger) && list.length > 1

  list.forEach((el, index) => arm(el, index, { ...options, stagger }))
  targetsOf.set(root, list)

  for (const el of previous) {
    if (!list.includes(el)) {
      PENDING.delete(el)
      observer?.unobserve(el)
    }
  }
}

export function unbindReveal(root: HTMLElement) {
  const list = targetsOf.get(root) ?? []
  for (const el of list) {
    PENDING.delete(el)
    observer?.unobserve(el)
    delete el.dataset.revealBound
  }
  targetsOf.delete(root)
}

export function refreshReveals() {
  if (!import.meta.client) return
  ensureRuntime()
  requestSweep()
}

/** Optional setup helper for a template ref. The `v-reveal` directive uses `bindReveal`. */
export function useReveal(target: Ref<HTMLElement | null>, options: RevealOptions = {}) {
  onMounted(() => {
    if (target.value) bindReveal(target.value, options)
  })
  onBeforeUnmount(() => {
    if (target.value) unbindReveal(target.value)
  })
}
