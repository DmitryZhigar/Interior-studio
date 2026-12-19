<script setup lang="ts">
const { t, localized } = useLocale()

const title = computed(() => localized(props.project, 'title'))
const description = computed(() => localized(props.project, 'description'))

const props = withDefaults(defineProps<{
  project: {
    slug: string
    title: string
    description?: string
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

const area = computed(() => {
  const match = description.value.match(/(\d+(?:[.,]\d+)?)\s*(?:м²|m²|m2|кв\.?\s*м)/i)
  return match?.[1]?.replace(',', '.') || ''
})

const meta = computed(() => {
  const city = t('contact.locationValue').split(',')[0]
  return area.value ? `${city} · ${area.value} ${t('projects.sqm')}` : city
})
</script>

<template>
  <NuxtLink
    :to="`/projects/${project.slug}`"
    class="project-card group block overflow-hidden rounded-[8px] border border-[#ffffff2e] bg-[#ffffff08] focus-visible:outline-none"
  >
    <div
      class="relative overflow-hidden"
      :class="variant === 'featured' ? 'project-card__media--featured h-[230px]' : 'aspect-[5/4]'"
    >
      <img
        :src="src"
        :alt="title"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        @error="imageFailed = true"
      >
    </div>

    <div class="project-card__body flex min-h-[96px] flex-col gap-3 px-6 py-[22px] sm:flex-row sm:items-center sm:justify-between sm:gap-5">
      <div class="min-w-0">
        <h3 class="truncate font-sans text-[20px] font-semibold text-[#F6F3EF]">
          {{ title }}
        </h3>
        <p class="mt-[7px] text-[12px] font-normal text-[#BDB7AF]">
          {{ meta }}
        </p>
      </div>
      <span class="shrink-0 text-[11px] font-bold uppercase tracking-normal text-[#F6F3EF] transition group-hover:text-accent">
        {{ t('ui.viewProject') }}
        <span class="rtl-mirror inline-block" aria-hidden="true">→</span>
      </span>
    </div>
  </NuxtLink>
</template>
