<script setup lang="ts">

const route = useRoute()
const { t, categoryName, localized } = useLocale()

const { data: project } = await useFetch(
 `/api/projects/by-slug/${route.params.slug}`
)

// unknown slug -> localized 404 page (app/error.vue)
if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const title = computed(() => localized(project.value, 'title'))
const description = computed(() => localized(project.value, 'description'))

useHead(() => ({ title: title.value || t('meta.projects') }))

const galleryImages = computed(() => {
  if (!project.value) {
    return []
  }

  const coverImage = project.value.coverImage

  return project.value.images
    ?.map((image: any) => image.url)
    .filter((url: string) => url && url !== coverImage) || []
})
</script>

<template>
  <div v-if="project">
    <!-- TITLE -->
    <section class="shell mb-12 lg:mb-16">
      <NuxtLink
        to="/projects"
        class="group mb-10 inline-flex items-center gap-3 text-caption font-medium uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light"
      >
        <span
          class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1"
          aria-hidden="true"
        >←</span>
        {{ t('ui.back') }}
      </NuxtLink>

      <div
        v-reveal="{ stagger: true }"
        class="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end"
      >
        <div>
          <p
            v-if="project.category"
            class="eyebrow eyebrow--line mb-6"
            data-reveal
          >
            {{ categoryName(project.category) }}
          </p>

          <h1
            class="heading-display text-ivory"
            data-reveal
          >
            {{ title }}
          </h1>
        </div>

        <p
          v-if="description"
          class="max-w-xl text-lead text-ivory-muted lg:pb-4"
          data-reveal
        >
          {{ description }}
        </p>
      </div>
    </section>

    <!-- COVER -->
    <section
      v-reveal="{ y: 30 }"
      class="shell"
    >
      <div class="group relative overflow-hidden bg-ink-800">
        <img
          :src="project.coverImage"
          :alt="title"
          class="aspect-[16/10] w-full object-cover transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:aspect-[21/9]"
        >
      </div>
    </section>

    <!-- GALLERY -->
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
        v-reveal="{ stagger: true }"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2"
      >
        <figure
          v-for="(image, index) in galleryImages"
          :key="`${image}-${index}`"
          data-reveal
          :class="[
            'group relative overflow-hidden bg-ink-800',
            index % 3 === 0 ? 'aspect-[16/10] sm:col-span-2' : 'aspect-[4/5]'
          ]"
        >
          <img
            :src="image"
            :alt="`${title} ${index + 1}`"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
          <figcaption class="absolute bottom-4 start-4 font-display text-h4 italic text-ivory/80">
            {{ String(index + 1).padStart(2, '0') }}
          </figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>
