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
  aspect?: 'portrait' | 'landscape' | 'square'
}>(), {
  index: 0,
  aspect: 'portrait'
})

const FALLBACK_IMAGE = '/images/home-interior-hero.jpg'
const imageFailed = ref(false)

const src = computed(() =>
  imageFailed.value || !props.project.coverImage ? FALLBACK_IMAGE : props.project.coverImage
)

const aspectClass = computed(() => ({
  portrait: 'aspect-[4/5]',
  landscape: 'aspect-[4/3]',
  square: 'aspect-square'
}[props.aspect]))

const number = computed(() => String(props.index + 1).padStart(2, '0'))
</script>

<template>
  <NuxtLink
    :to="`/projects/${project.slug}`"
    class="project-card group block focus-visible:outline-none"
  >
    <div
      :class="[
        'relative overflow-hidden rounded-[2px] bg-ink-800 ring-1 ring-[var(--border-color)] transition-shadow duration-700 group-hover:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] group-focus-visible:ring-brass',
        aspectClass
      ]"
    >
      <img
        :src="src"
        :alt="title"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.07] motion-reduce:group-hover:scale-100"
        @error="imageFailed = true"
      >

      <!-- hover veil -->
      <div class="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent opacity-60 transition-opacity duration-700 group-hover:opacity-90" />

      <!-- category tag -->
      <span
        v-if="project.category?.name"
        class="absolute start-4 top-4 rounded-full border border-white/20 bg-ink/50 px-3 py-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-ivory backdrop-blur-md"
      >
        {{ categoryName(project.category) }}
      </span>

      <!-- index -->
      <span class="absolute end-4 top-3 font-display text-h4 italic text-ivory/70">
        {{ number }}
      </span>

      <!-- reveal CTA -->
      <span class="absolute bottom-5 left-5 right-5 flex items-center justify-between text-caption font-medium uppercase tracking-[0.18em] text-ivory">
        <span class="translate-y-3 opacity-0 transition-all duration-700 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          {{ t('ui.viewProject') }}
        </span>
        <span
          class="rtl-mirror grid h-11 w-11 scale-75 place-items-center rounded-full bg-brass text-ink opacity-0 transition-all duration-700 ease-out-expo group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
          aria-hidden="true"
        >↗</span>
      </span>
    </div>

    <div class="mt-5 flex items-baseline justify-between gap-4">
      <h3
        class="line-clamp-3 font-display text-h3 text-ivory transition-colors duration-500 group-hover:text-brass-light"
        :title="title"
      >
        {{ title }}
      </h3>
    </div>

    <span
      class="mt-4 block h-px w-full origin-left rtl:origin-right scale-x-[0.15] bg-brass transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
      aria-hidden="true"
    />
  </NuxtLink>
</template>
