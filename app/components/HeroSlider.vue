<script setup lang="ts">
import gsap from 'gsap'

type ProjectLike = {
  id?: number | string
  slug?: string
  title?: string
  coverImage?: string | null
  category?: { name?: string, slug?: string } | null
}

type ConfiguredSlide = {
  id: number
  projectId: number | null
  imageUrl: string
  project?: (ProjectLike & { translations?: any }) | null
}

const props = withDefaults(defineProps<{
  projects?: ProjectLike[] | null
  /** slides configured in /admin/slider, in order; empty = default behaviour */
  slides?: ConfiguredSlide[] | null
  interval?: number
}>(), {
  projects: () => [],
  slides: () => [],
  interval: 6500
})

const { t, categoryName, localized } = useLocale()

const FALLBACK_IMAGE = '/images/home-interior-hero.jpg'
const isStudioHero = (src: string) => src === FALLBACK_IMAGE
// default slider (nothing configured): studio + up to 5 projects, as before
const MAX_SLIDES = 6
// configured in /admin/slider (same limit as the server)
const MAX_CONFIGURED = 8

type Slide = {
  key: string
  image: string
  title: string
  category: string
  to: string
  description: string
}

const slides = computed<Slide[]>(() => {
  const studio: Slide = {
    key: 'studio',
    image: FALLBACK_IMAGE,
    title: t('ui.slider.studioTitle'),
    category: t('ui.slider.studioCategory'),
    to: '/studio',
    description: t('ui.slider.studioDescription')
  }

  // configured in the admin: exactly these slides, in this order
  const configured = (props.slides || []).filter(slide => slide && slide.imageUrl)
  if (configured.length) {
    return configured.slice(0, MAX_CONFIGURED).map<Slide>(slide =>
      slide.projectId === null || !slide.project
        ? { ...studio, key: `s-${slide.id}`, image: slide.imageUrl || FALLBACK_IMAGE }
        : {
            key: `c-${slide.id}`,
            image: slide.imageUrl,
            title: localized(slide.project, 'title'),
            category: categoryName(slide.project.category) || t('projects.all'),
            to: `/projects/${slide.project.slug}`,
            description: ''
          }
    )
  }

  const fromProjects = (props.projects || [])
    .filter(project => project && project.coverImage && project.slug)
    .slice(0, MAX_SLIDES - 1)
    .map<Slide>(project => ({
      key: `p-${project.id ?? project.slug}`,
      image: project.coverImage as string,
      title: localized(project, 'title'),
      category: categoryName(project.category) || t('projects.all'),
      to: `/projects/${project.slug}`,
      description: ''
    }))

  return [studio, ...fromProjects]
})

const current = ref(0)
const progress = ref(0)
const isHovered = ref(false)
const hasFocus = ref(false)
const pageHidden = ref(false)
const reducedMotion = ref(false)
const failed = ref<Record<string, boolean>>({})

const total = computed(() => slides.value.length)
const active = computed(() => slides.value[current.value] ?? slides.value[0]!)
const isPaused = computed(() =>
  isHovered.value || hasFocus.value || pageHidden.value || reducedMotion.value || total.value < 2
)


const srcFor = (slide: Slide) => (failed.value[slide.key] ? FALLBACK_IMAGE : slide.image)

useHead(() => {
  const first = slides.value[0]
  if (!first || !isStudioHero(srcFor(first))) return {}

  return {
    link: [{
      key: 'hero-preload',
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/home-interior-hero.webp',
      imageSrcset: '/images/home-interior-hero-960.webp 960w, /images/home-interior-hero.webp 1560w',
      imageSizes: '100vw',
      fetchpriority: 'high'
    }]
  }
})

const onImageError = (slide: Slide) => {
  if (!failed.value[slide.key]) {
    failed.value = { ...failed.value, [slide.key]: true }
  }
}

const goTo = (index: number) => {
  const n = total.value
  if (!n) return
  current.value = ((index % n) + n) % n
  progress.value = 0
}

const next = () => goTo(current.value + 1)
const prev = () => goTo(current.value - 1)

watch(total, (n) => {
  if (current.value >= n) goTo(0)
})

// ---- autoplay (rAF so pausing freezes the progress bar exactly) ----
// The hero fills the viewport, so hover-pause is bound to the interactive
// zones (caption card + controls bar) — otherwise a resting desktop cursor
// would keep the slideshow frozen forever. Focus anywhere inside also pauses.
let raf = 0
let last = 0

const tick = (now: number) => {
  const dt = last ? now - last : 0
  last = now

  if (!isPaused.value) {
    progress.value += dt / props.interval
    if (progress.value >= 1) next()
  }

  raf = requestAnimationFrame(tick)
}

// ---- swipe ----
let touchX = 0
let touchY = 0

const onTouchStart = (e: TouchEvent) => {
  touchX = e.touches[0]?.clientX ?? 0
  touchY = e.touches[0]?.clientY ?? 0
}

// in RTL (Hebrew) the slides read right-to-left, so swipe/arrow keys are mirrored
const isRtl = () => import.meta.client && document.documentElement.dir === 'rtl'

const onTouchEnd = (e: TouchEvent) => {
  const dx = ((e.changedTouches[0]?.clientX ?? 0) - touchX) * (isRtl() ? -1 : 1)
  const dy = (e.changedTouches[0]?.clientY ?? 0) - touchY
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? next() : prev()
  }
}

const onKeydown = (e: KeyboardEvent) => {
  const forward = isRtl() ? 'ArrowLeft' : 'ArrowRight'
  const back = isRtl() ? 'ArrowRight' : 'ArrowLeft'
  if (e.key === forward) {
    e.preventDefault()
    next()
  } else if (e.key === back) {
    e.preventDefault()
    prev()
  }
}

const onFocusOut = (e: FocusEvent) => {
  const root = e.currentTarget as HTMLElement
  if (!root.contains(e.relatedTarget as Node | null)) hasFocus.value = false
}

const onVisibility = () => {
  pageHidden.value = document.hidden
}

// ---- entrance ----
const rootRef = ref<HTMLElement | null>(null)
const parallaxRef = ref<HTMLElement | null>(null)
useHeroParallax(parallaxRef)
let ctx: gsap.Context | undefined

onMounted(() => {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = mq.matches

  document.addEventListener('visibilitychange', onVisibility)
  raf = requestAnimationFrame(tick)

  if (!rootRef.value || reducedMotion.value) return

  ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.fromTo('[data-hero-bg]', { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
      .fromTo('[data-hero-line]', { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.4, stagger: 0.12 }, 0.25)
      .fromTo('[data-hero-in]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.6)
  }, rootRef.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  document.removeEventListener('visibilitychange', onVisibility)
  ctx?.revert()
})
</script>

<template>
  <section
    ref="rootRef"
    class="hero snap-block snap-block--hero relative isolate flex min-h-[900px] w-full flex-col overflow-hidden bg-[var(--bg-main)] lg:h-screen lg:min-h-[900px]"
    aria-roledescription="carousel"
    :aria-label="t('ui.slider.label')"
    @focusin="hasFocus = true"
    @focusout="onFocusOut"
    @keydown="onKeydown"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <!-- SLIDES -->
    <div
      ref="parallaxRef"
      class="hero-parallax -z-10"
    >
      <div
        class="absolute inset-0"
        data-hero-bg
        :aria-live="isPaused ? 'polite' : 'off'"
      >
      <div
        v-for="(slide, index) in slides"
        :key="slide.key"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${index + 1} ${t('ui.slider.of')} ${total}: ${slide.title}`"
        :aria-hidden="index !== current"
        :class="['hero-slide absolute inset-0', { 'is-active': index === current }]"
      >
        <picture
          v-if="isStudioHero(srcFor(slide))"
          class="block h-full w-full"
        >
          <source
            type="image/avif"
            srcset="/images/home-interior-hero-960.avif 960w, /images/home-interior-hero.avif 1560w"
            sizes="100vw"
          >
          <source
            type="image/webp"
            srcset="/images/home-interior-hero-960.webp 960w, /images/home-interior-hero.webp 1560w"
            sizes="100vw"
          >
          <img
            src="/images/home-interior-hero.jpg"
            :alt="slide.title"
            :loading="index === 0 ? 'eager' : 'lazy'"
            :fetchpriority="index === 0 ? 'high' : 'auto'"
            decoding="async"
            width="1560"
            height="1300"
            class="hero-slide__img h-full w-full object-cover"
            @error="onImageError(slide)"
          >
        </picture>
        <img
          v-else
          :src="srcFor(slide)"
          :alt="slide.title"
          :loading="index === 0 ? 'eager' : 'lazy'"
          :fetchpriority="index === 0 ? 'high' : 'auto'"
          decoding="async"
          class="hero-slide__img h-full w-full object-cover"
          @error="onImageError(slide)"
        >
      </div>

      <!-- exact Figma left-to-right veil: 94% → 58% → 15% -->
      <div class="hero-veil-x absolute inset-0 z-[2]" />
      </div>
      <div
        class="hero-veil"
        aria-hidden="true"
      />
    </div>

    <!-- CONTENT -->
    <div class="shell-wide relative flex flex-1 flex-col pb-8 pt-[8.75rem] sm:pb-10">
      <div class="max-w-[920px]">
        <p
          class="mb-6 inline-flex items-center gap-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ivory"
          data-hero-in
        >
          <span class="h-1.5 w-1.5 rounded-full bg-[#B91C1C]" aria-hidden="true" />
          {{ t('home.eyebrow') }}
        </p>

        <h1 class="heading-1 max-w-[920px] text-ivory">
          <span class="block overflow-hidden pb-[0.08em]"><span
            class="block"
            data-hero-line
          >{{ t('home.titleLine1') }}</span></span>
          <span
            v-if="t('home.titleLine2')"
            class="block overflow-hidden pb-[0.08em]"
          ><span
            class="block"
            data-hero-line
          >{{ t('home.titleLine2') }}</span></span>
        </h1>

        <div
          class="mt-10 lg:mt-16"
          data-hero-in
        >
          <NuxtLink
            to="/projects"
            class="btn-glass w-[378px] max-w-full"
          >
            {{ t('home.cta') }}
          </NuxtLink>
        </div>
      </div>

      <div
        class="mt-auto flex flex-col gap-8 pt-12 lg:flex-row lg:items-end lg:justify-between"
        data-hero-in
      >
        <dl class="grid grid-cols-3 gap-4 sm:gap-10">
          <div>
            <dt class="text-[1.75rem] font-semibold leading-none text-ivory sm:text-[2rem]">{{ t('home.metric1Value') }}</dt>
            <dd class="mt-2 max-w-[9.5rem] text-caption text-ivory/80">{{ t('home.metric1Label') }}</dd>
          </div>
          <div>
            <dt class="text-[1.75rem] font-semibold leading-none text-ivory sm:text-[2rem]">{{ t('home.metric2Value') }}</dt>
            <dd class="mt-2 max-w-[9.5rem] text-caption text-ivory/80">{{ t('home.metric2Label') }}</dd>
          </div>
          <div>
            <dt class="text-[1.75rem] font-semibold leading-none text-ivory sm:text-[2rem]">{{ t('home.metric3Value') }}</dt>
            <dd class="mt-2 max-w-[9.5rem] text-caption text-ivory/80">{{ t('home.metric3Label') }}</dd>
          </div>
        </dl>

        <div
          class="flex h-[77px] w-full max-w-[370px] flex-col justify-center rounded-[8px] border border-white/[0.22] bg-white/[0.09] px-5 backdrop-blur-md"
          @mouseenter="isHovered = true"
          @mouseleave="isHovered = false"
        >
          <div class="flex items-center justify-between gap-3">
            <p class="text-sm font-semibold tracking-[0.08em] text-ivory">
              {{ String(current + 1).padStart(2, '0') }} / {{ String(total).padStart(2, '0') }}
              <span aria-hidden="true"> •</span>
            </p>
            <div class="flex items-center gap-3 text-xl leading-none text-ivory">
              <button
                type="button"
                class="transition hover:text-accent"
                :aria-label="t('ui.slider.prev')"
                @click="prev"
              >
                <span class="rtl-mirror inline-block">‹</span>
              </button>
              <button
                type="button"
                class="transition hover:text-accent"
                :aria-label="t('ui.slider.next')"
                @click="next"
              >
                <span class="rtl-mirror inline-block">›</span>
              </button>
            </div>
          </div>
          <div class="mt-3 h-[2px] w-full bg-white/[0.45]">
            <div
              class="h-full bg-ivory transition-[width] duration-150"
              :style="{ width: `${Math.min(100, ((current + progress) / Math.max(total, 1)) * 100)}%` }"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-veil-x {
  background: linear-gradient(90deg, rgba(13, 11, 10, 0.94) 0%, rgba(13, 11, 10, 0.58) 52%, rgba(13, 11, 10, 0.15) 100%);
}

[dir='rtl'] .hero-veil-x {
  background: linear-gradient(270deg, rgba(13, 11, 10, 0.94) 0%, rgba(13, 11, 10, 0.58) 52%, rgba(13, 11, 10, 0.15) 100%);
}

.hero-slide {
  opacity: 0;
  visibility: hidden;
  transition: opacity 1.4s var(--ease-out-expo), visibility 0s linear 1.4s;
}

.hero-slide.is-active {
  opacity: 1;
  visibility: visible;
  transition: opacity 1.4s var(--ease-out-expo), visibility 0s;
  z-index: 1;
}

.hero-slide__img {
  transform: scale(1.08);
  transition: transform 1.6s var(--ease-out-expo);
}

/* slow Ken Burns on the active slide */
.hero-slide.is-active .hero-slide__img {
  animation: kenburns 14s ease-out forwards;
}

@keyframes kenburns {
  from { transform: scale(1.08); }
  to { transform: scale(1); }
}

.caption-enter-active,
.caption-leave-active {
  transition: opacity 0.5s var(--ease-out-expo), transform 0.5s var(--ease-out-expo);
}

.caption-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.caption-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.scroll-cue::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--accent);
  transform: translateY(-100%);
  animation: cue 2.4s var(--ease-out-expo) infinite;
}

@keyframes cue {
  0% { transform: translateY(-100%); }
  60%, 100% { transform: translateY(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .hero-slide.is-active .hero-slide__img {
    animation: none;
    transform: none;
  }
}
</style>
