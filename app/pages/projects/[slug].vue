<script setup lang="ts">

const route = useRoute()
const { t, categoryName, localized } = useLocale()

const { data: project, error } = await useFetch(
 `/api/projects/by-slug/${route.params.slug}`
)

// unknown slug or unpublished draft -> localized 404 page (app/error.vue)
if (error.value || !project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const title = computed(() => localized(project.value, 'title'))
const description = computed(() => localized(project.value, 'description'))

usePageSeo(() => ({
  title: title.value || t('meta.projects'),
  description: clipMetaDescription(description.value || t('meta.description')),
  image: project.value?.coverImage || '/images/home-interior-hero.webp',
  type: 'article'
}))

// Description: blank lines separate paragraphs. The first paragraph is the lead on the
// first screen (clamped); the full text follows below when there is more to read.
const paragraphs = computed(() =>
  (description.value || '')
    .split(/\n\s*\n/)
    .map(part => part.trim())
    .filter(Boolean)
)
const lead = computed(() => paragraphs.value[0] || '')
const hasMoreText = computed(() => paragraphs.value.length > 1 || lead.value.length > 260)

const galleryImages = computed<string[]>(() => {
  if (!project.value) {
    return []
  }

  const coverImage = project.value.coverImage

  return project.value.images
    ?.map((image: any) => image.url)
    .filter((url: string) => url && url !== coverImage) || []
})

// ---- lightbox ----
const lightboxIndex = ref<number | null>(null)
const lightboxImage = computed(() =>
  lightboxIndex.value === null ? '' : galleryImages.value[lightboxIndex.value] || ''
)

const openLightbox = (index: number) => {
  lightboxIndex.value = index
}

const closeLightbox = () => {
  lightboxIndex.value = null
}

const step = (delta: number) => {
  if (lightboxIndex.value === null) return
  const total = galleryImages.value.length
  lightboxIndex.value = (lightboxIndex.value + delta + total) % total
}

const isRtl = () => import.meta.client && document.documentElement.dir === 'rtl'

const onKeydown = (event: KeyboardEvent) => {
  if (lightboxIndex.value === null) return
  if (event.key === 'Escape') closeLightbox()
  if (event.key === 'ArrowRight') step(isRtl() ? -1 : 1)
  if (event.key === 'ArrowLeft') step(isRtl() ? 1 : -1)
}

watch(lightboxIndex, (value) => {
  if (import.meta.client) {
    document.documentElement.style.overflow = value === null ? '' : 'hidden'
  }
})

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <div v-if="project">
    <!-- FIRST SCREEN: back link, category, title, lead + cover — all within one viewport -->
    <section class="project-hero shell">
      <NuxtLink
        to="/projects"
        class="group mb-6 inline-flex w-fit items-center gap-3 text-caption font-medium uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light"
      >
        <span
          class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1"
          aria-hidden="true"
        >←</span>
        {{ t('ui.back') }}
      </NuxtLink>

      <div
        v-reveal="{ stagger: true }"
        class="mb-6 grid gap-5 lg:mb-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-end lg:gap-12"
      >
        <div class="min-w-0">
          <p
            v-if="project.category"
            class="eyebrow eyebrow--line mb-4"
            data-reveal
          >
            {{ categoryName(project.category) }}
          </p>

          <h1
            class="project-title font-display text-ivory"
            data-reveal
          >
            {{ title }}
          </h1>
        </div>

        <p
          v-if="lead"
          class="project-lead max-w-xl text-body text-ivory-muted lg:pb-1"
          data-reveal
        >
          {{ lead }}
        </p>
      </div>

      <div
        v-reveal="{ y: 30 }"
        class="project-cover group relative overflow-hidden bg-ink-800"
      >
        <img
          :src="project.coverImage"
          :alt="title"
          class="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        >
      </div>
    </section>

    <!-- FULL DESCRIPTION (only when there is more than the lead) -->
    <section
      v-if="hasMoreText"
      class="shell pt-14 lg:pt-20"
    >
      <div
        v-reveal="{ stagger: true }"
        class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"
      >
        <p
          class="eyebrow eyebrow--line self-start lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:pt-2"
          data-reveal
        >
          {{ t('ui.aboutProject') }}
        </p>
        <div
          class="project-text max-w-3xl space-y-6 text-lead text-ivory/85"
          data-reveal
        >
          <p
            v-for="(paragraph, index) in paragraphs"
            :key="index"
          >
            {{ paragraph }}
          </p>
        </div>
      </div>
    </section>

    <!-- GALLERY: masonry columns keep any mix of portrait / landscape photos tidy -->
    <section
      v-if="galleryImages.length"
      class="shell pt-section"
    >
      <div
        v-reveal
        class="section-index mb-10"
      >
        <span class="section-index__num">{{ String(galleryImages.length).padStart(2, '0') }}</span>
        <span>{{ t('ui.gallery') }}</span>
        <span class="section-index__rule" />
      </div>

      <div class="columns-1 gap-6 sm:columns-2 lg:columns-3">
        <button
          v-for="(image, index) in galleryImages"
          :key="`${image}-${index}`"
          type="button"
          class="group relative mb-6 block w-full break-inside-avoid overflow-hidden bg-ink-800 focus-visible:outline focus-visible:outline-1 focus-visible:outline-brass"
          :aria-label="`${t('ui.openImage')} ${index + 1}`"
          @click="openLightbox(index)"
        >
          <img
            :src="image"
            :alt="`${title} ${index + 1}`"
            loading="lazy"
            class="block h-auto w-full transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
        </button>
      </div>
    </section>

    <!-- LIGHTBOX -->
    <Teleport to="body">
      <Transition name="lightbox">
        <div
          v-if="lightboxIndex !== null"
          class="fixed inset-0 z-[150] flex items-center justify-center bg-ink/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          :aria-label="t('ui.gallery')"
          @click.self="closeLightbox"
        >
          <img
            :key="lightboxImage"
            :src="lightboxImage"
            :alt="`${title} ${lightboxIndex + 1}`"
            class="lightbox-img max-h-[86svh] max-w-[92vw] object-contain"
          >

          <p class="absolute start-1/2 top-6 -translate-x-1/2 font-display text-h4 italic text-ivory/80 rtl:translate-x-1/2">
            {{ lightboxIndex + 1 }} / {{ galleryImages.length }}
          </p>

          <button
            type="button"
            class="lightbox-btn absolute end-5 top-5"
            :aria-label="t('estimate.close')"
            @click="closeLightbox"
          >
            ✕
          </button>
          <button
            v-if="galleryImages.length > 1"
            type="button"
            class="lightbox-btn absolute start-5 top-1/2 -translate-y-1/2"
            :aria-label="t('ui.slider.prev')"
            @click="step(-1)"
          >
            <span class="rtl-mirror inline-block">←</span>
          </button>
          <button
            v-if="galleryImages.length > 1"
            type="button"
            class="lightbox-btn absolute end-5 top-1/2 -translate-y-1/2"
            :aria-label="t('ui.slider.next')"
            @click="step(1)"
          >
            <span class="rtl-mirror inline-block">→</span>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
/* Title sized so that even ~100 characters stay within 2–3 lines next to the lead. */
.project-title {
  font-size: clamp(2rem, 1.1rem + 2.1vw, 3.5rem);
  line-height: 1.04;
  letter-spacing: -0.01em;
  font-weight: 400;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.project-lead {
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.project-text p { white-space: pre-line; }

/* Small / short screens: cover keeps a pleasant ratio and the page simply scrolls. */
.project-cover { aspect-ratio: 16 / 10; }

/* Desktop: the first screen is exactly one viewport — the cover takes whatever height is left. */
/* The image is absolutely positioned, so it never stretches or leaves a gap: the box size
   comes only from the layout and the photo is always cropped with object-fit: cover. */
.project-cover img { object-fit: cover; }

@media (min-width: 1024px) and (min-height: 600px) {
  /* min-height (not height): on short or zoomed screens the first screen grows a little
     instead of squeezing the cover into a thin strip */
  .project-hero {
    display: flex;
    flex-direction: column;
    min-height: calc(100svh - var(--header-h) - 1.5rem);
    padding-bottom: 2rem;
  }

  .project-cover {
    aspect-ratio: auto;
    flex: 1 1 auto;
    /* never flatter than ~3.2:1 */
    min-height: max(16rem, 29vw);
  }

  .project-lead { -webkit-line-clamp: 4; }
}

.lightbox-btn {
  display: grid;
  height: 3rem;
  width: 3rem;
  place-items: center;
  border-radius: 9999px;
  border: 1px solid rgba(198, 164, 122, 0.5);
  color: #DCC3A1;
  background: rgba(18, 16, 14, 0.5);
  transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
}
.lightbox-btn:hover { background: #C6A47A; color: #12100E; border-color: #C6A47A; }

.lightbox-enter-active,
.lightbox-leave-active { transition: opacity 0.35s ease; }
.lightbox-enter-from,
.lightbox-leave-to { opacity: 0; }

.lightbox-img { animation: lightbox-in 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes lightbox-in { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .lightbox-img { animation: none; }
}
</style>
