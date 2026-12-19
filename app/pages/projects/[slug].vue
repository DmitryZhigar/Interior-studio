<script setup lang="ts">

const route = useRoute()
const { t, categoryName, localized } = useLocale()

const heroRef = ref<HTMLElement | null>(null)
const parallaxRef = ref<HTMLElement | null>(null)
useHeroParallax(parallaxRef, heroRef)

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

const lightboxIndex = ref<number | null>(null)

const openLightbox = (index: number) => {
  lightboxIndex.value = index
}
</script>

<template>
  <div v-if="project">
    <!-- FIRST SCREEN: back link, category, title, lead + cover — all within one viewport -->
    <section
      ref="heroRef"
      class="project-hero shell"
    >
      <NuxtLink
        to="/projects"
        class="hero-in group mb-6 inline-flex w-fit items-center gap-3 text-caption font-medium uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-accent"
        style="--d: 0.02s"
      >
        <span
          class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1"
          aria-hidden="true"
        >←</span>
        {{ t('ui.back') }}
      </NuxtLink>

      <div class="mb-6 grid gap-5 lg:mb-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
        <div class="min-w-0">
          <p
            v-if="project.category"
            class="hero-in eyebrow eyebrow--line mb-4"
            style="--d: 0.08s"
          >
            {{ categoryName(project.category) }}
          </p>

          <h1
            class="hero-in project-title font-sans font-semibold text-ivory"
            style="--d: 0.14s"
          >
            {{ title }}
          </h1>
        </div>

        <p
          v-if="lead"
          class="hero-in project-lead max-w-xl text-body text-ivory-muted lg:pb-1"
          style="--d: 0.24s"
        >
          {{ lead }}
        </p>
      </div>

      <div class="project-cover group relative overflow-hidden rounded-xl bg-[var(--bg-card)]">
        <div
          ref="parallaxRef"
          class="hero-parallax"
        >
          <div class="hero-media-reveal">
            <img
              :src="project.coverImage"
              :alt="title"
              class="h-full w-full object-cover transition-transform duration-[1800ms] ease-out-expo group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            >
          </div>
        </div>
        <div
          class="hero-veil"
          aria-hidden="true"
        />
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

      <div
        v-reveal="{ stagger: true, y: 28 }"
        class="columns-1 gap-6 sm:columns-2 lg:columns-3"
      >
        <button
          v-for="(image, index) in galleryImages"
          :key="`${image}-${index}`"
          type="button"
          data-reveal
          class="group relative mb-6 block w-full break-inside-avoid overflow-hidden rounded-lg bg-[var(--bg-card)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
          :aria-label="`${t('ui.openImage')} ${index + 1}`"
          @click="openLightbox(index)"
        >
          <img
            :src="image"
            :alt="`${title} ${index + 1}`"
            loading="lazy"
            class="block h-auto w-full transition-transform duration-[1800ms] ease-out-expo group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
        </button>
      </div>
    </section>

    <GalleryLightbox
      v-model="lightboxIndex"
      :images="galleryImages"
      :title="title"
    />
  </div>
</template>

<style scoped>
/* Title sized so that even ~100 characters stay within 2–3 lines next to the lead. */
.project-title {
  font-size: clamp(2rem, 1.1rem + 2.1vw, 3.5rem);
  line-height: 1.04;
  letter-spacing: -0.01em;
  font-weight: 600;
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

/* Desktop: the first screen is exactly one viewport — the cover takes whatever height is left.
   The photo sits in an absolutely positioned parallax layer and is cropped with object-fit. */
.project-cover img { object-fit: cover; height: 100%; width: 100%; }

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

</style>
