<script setup lang="ts">
const { t } = useLocale()
const { data: projects } = await useFetch('/api/projects')

const allCategory = '__all'
const activeCategory = ref(allCategory)
const expanded = ref(false)

useHead(() => ({
  htmlAttrs: {
    class: expanded.value ? 'snap-portfolio snap-portfolio-open' : 'snap-portfolio'
  }
}))

const categories = computed(() => {
  if (!projects.value) {
    return [
      {
        id: allCategory,
        label: t('projects.all')
      }
    ]
  }

  const existingCategories = projects.value
    .filter(project => project.category)
    .map(project => project.category!.name)

  return [
    {
      id: allCategory,
      label: t('projects.all')
    },
    ...[...new Set(existingCategories)].map(category => ({
      id: category,
      label: category
    }))
  ]
})

const filteredProjects = computed(() => {
  if (!projects.value) {
    return []
  }

  if (activeCategory.value === allCategory) {
    return projects.value
  }

  return projects.value.filter(
    project =>
      project.category &&
      project.category.name === activeCategory.value
  )
})

const previewProjects = computed(() => filteredProjects.value.slice(0, 3))
const restProjects = computed(() => filteredProjects.value.slice(3))

const selectCategory = (id: string) => {
  activeCategory.value = id
  expanded.value = false

  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

const snapBlocks = () => Array.from(document.querySelectorAll<HTMLElement>('.snap-block'))

const scrollToSnap = (index: number) => {
  const blocks = snapBlocks()
  const next = blocks[Math.min(blocks.length - 1, Math.max(0, index))]
  next?.scrollIntoView({ behavior: 'auto', block: 'start' })
}

let snapLock = false

const onWheel = (event: WheelEvent) => {
  if (expanded.value) return
  if (event.ctrlKey || event.deltaY === 0) return
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
  if (window.matchMedia('(max-width: 1023px), (max-height: 639px), (prefers-reduced-motion: reduce)').matches) return

  event.preventDefault()
  if (snapLock) return

  const blocks = snapBlocks()
  if (blocks.length < 2) return

  const y = window.scrollY
  let index = 0
  blocks.forEach((block, i) => {
    const top = block.getBoundingClientRect().top + window.scrollY
    if (top <= y + 32) index = i
  })

  snapLock = true
  scrollToSnap(index + (event.deltaY > 0 ? 1 : -1))
  window.setTimeout(() => {
    snapLock = false
  }, 500)
}

onMounted(() => {
  window.addEventListener('wheel', onWheel, { passive: false })
})

onBeforeUnmount(() => {
  window.removeEventListener('wheel', onWheel)
})

const toggleExpanded = async () => {
  const opening = !expanded.value
  expanded.value = opening

  if (!opening) {
    await nextTick()
    document.getElementById('more-projects')?.scrollIntoView()
  }
}
</script>

<template>
  <div>
    <!-- BLOCK 1 — title, filters, three projects -->
    <section
      class="snap-block snap-block--portfolio snap-portfolio-lead"
      aria-labelledby="projects-title"
    >
      <div class="shell">
        <header class="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
          <div v-reveal="{ stagger: true }">
            <p
              class="eyebrow eyebrow--line mb-4"
              data-reveal
            >
              {{ t('projects.eyebrow') }}
            </p>

            <h1
              id="projects-title"
              class="heading-display text-ivory"
              data-reveal
            >
              {{ t('projects.title') }}
            </h1>
          </div>

          <p
            v-reveal="{ delay: 0.15 }"
            class="max-w-md text-lead text-ivory-muted lg:pb-2"
          >
            {{ t('ui.projectsLead') }}
          </p>
        </header>

        <div
          v-reveal
          class="portfolio-filters mb-8 border-y border-[var(--border-color)] py-3"
        >
          <div
            class="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]"
            role="toolbar"
            :aria-label="t('projects.eyebrow')"
          >
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              :aria-pressed="activeCategory === category.id"
              :class="[
                'inline-flex shrink-0 items-center rounded-full px-5 py-2.5 text-caption font-medium uppercase tracking-[0.16em] transition-colors duration-500',
                activeCategory === category.id
                  ? 'bg-ivory text-ink'
                  : 'text-ivory-muted hover:bg-white/[0.06] hover:text-ivory'
              ]"
              @click="selectCategory(category.id)"
            >
              {{ category.label }}
            </button>
          </div>
        </div>

        <div
          v-if="previewProjects.length"
          v-reveal="{ stagger: true, y: 40 }"
          class="portfolio-grid grid min-h-0 gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="(project, index) in previewProjects"
            :key="project.id"
            data-reveal
          >
            <ProjectCard
              :project="project"
              :index="index"
            />
          </div>
        </div>

        <p
          v-else
          class="py-16 text-center font-display text-h3 italic text-ivory-muted"
        >
          {{ t('ui.empty') }}
        </p>
      </div>
    </section>

    <!-- BLOCK 2 — remaining projects, collapsed. Same full-screen snap as the home footer. -->
    <section
      v-if="restProjects.length"
      id="more-projects"
      class="snap-block snap-block--footer"
      :class="{ 'is-open': expanded }"
      aria-labelledby="more-projects-title"
    >
      <div class="shell snap-footer-inner">
        <button
          type="button"
          class="snap-footer-cta group text-left"
          :aria-expanded="expanded"
          aria-controls="more-projects-grid"
          @click="toggleExpanded"
        >
          <span
            id="more-projects-title"
            class="heading-1 max-w-4xl text-ivory transition-colors duration-500 group-hover:text-brass-light"
          >
            {{ t('ui.projectsMoreTitle') }}
          </span>

          <span class="inline-flex shrink-0 items-center gap-4 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ expanded ? t('ui.projectsLessAction') : t('ui.projectsMoreAction') }}
            <span
              :class="[
                'grid h-20 w-20 place-items-center rounded-full border border-brass text-xl text-brass transition-all duration-700 ease-out-expo group-hover:bg-brass group-hover:text-ink',
                expanded ? 'rotate-180' : 'group-hover:translate-y-1'
              ]"
              aria-hidden="true"
            >↓</span>
          </span>
        </button>

        <div
          v-if="expanded"
          id="more-projects-grid"
          class="grid gap-x-8 gap-y-16 pb-16 pt-10 md:grid-cols-2 xl:grid-cols-3"
        >
          <ProjectCard
            v-for="(project, index) in restProjects"
            :key="project.id"
            :project="project"
            :index="index + previewProjects.length"
          />
        </div>
      </div>
    </section>
  </div>
</template>
