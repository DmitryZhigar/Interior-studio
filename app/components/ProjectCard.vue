<script setup lang="ts">
const { t, categoryName, localized } = useLocale()

const title = computed(() => localized(props.project, 'title'))

const props = withDefaults(defineProps<{
  project: {
    slug: string
    title: string
    coverImage?: string | null
    category?: { name?: string, slug?: string } | null
    [key: string]: any
  }
  index?: number
  variant?: 'grid' | 'featured'
}>(), {
  index: 0,
  variant: 'grid'
})

const FALLBACK_IMAGE = '/images/home-interior-hero-960.webp'
const imageFailed = ref(false)

const src = computed(() =>
  imageFailed.value || !props.project.coverImage ? FALLBACK_IMAGE : props.project.coverImage
)
</script>

<template>
  <NuxtLink
    :to="`/projects/${project.slug}`"
    class="project-card group block overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] focus-visible:outline-none"
  >
    <div class="relative overflow-hidden" :class="variant === 'featured' ? 'aspect-[16/9]' : 'aspect-[5/4]'">
      <img
        :src="src"
        :alt="title"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        @error="imageFailed = true"
      >

      <span
        v-if="project.category?.name"
        class="absolute start-4 top-4 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ivory backdrop-blur-md"
      >
        {{ categoryName(project.category) }}
      </span>
    </div>

    <div class="flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        <h3 class="truncate font-sans text-lg font-semibold text-ivory">
          {{ title }}
        </h3>
        <p class="mt-1 text-caption text-ivory-muted">
          {{ categoryName(project.category) || t('projects.all') }}
          <span aria-hidden="true"> · </span>
          {{ t('contact.locationValue') }}
        </p>
      </div>
      <span class="shrink-0 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ivory transition group-hover:text-accent">
        {{ t('ui.viewProject') }}
        <span class="rtl-mirror inline-block" aria-hidden="true">→</span>
      </span>
    </div>
  </NuxtLink>
</template>
