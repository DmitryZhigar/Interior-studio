<script setup lang="ts">
const { t, categoryName } = useLocale()
const { data: projects } = await useFetch('/api/projects')

const allCategory = '__all'
const activeCategory = ref(allCategory)
const expanded = ref(false)

useHead(() => ({
  title: t('meta.projects'),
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

  // id stays the DB name (used for filtering); the label is localized
  const existingCategories = new Map<string, string>()
  for (const project of projects.value) {
    if (project.category && !existingCategories.has(project.category.name)) {
      existingCategories.set(project.category.name, categoryName(project.category))
    }
  }

  return [
    {
      id: allCategory,
      label: t('projects.all')
    },
    ...[...existingCategories].map(([id, label]) => ({
      id,
      label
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

const toggleExpanded = async () => {
  const opening = !expanded.value
  expanded.value = opening

  if (opening) {
    // relax the mandatory snap right away, otherwise it cancels the smooth scroll
    document.documentElement.classList.add('snap-portfolio-open')
    await nextTick()
    const target = document.getElementById('more-projects')
    if (target) {
      const header = parseFloat(getComputedStyle(document.documentElement).fontSize) * 5.5
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - header, behavior: 'smooth' })
    }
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
            class="max-w-md text-lead text-ivory-muted lg:pb-2 lg:text-body"
          >
            {{ t('ui.projectsLead') }}
          </p>
        </header>

        <div
          v-reveal
          class="portfolio-filters mb-8 min-w-0 border-y border-[var(--border-color)] py-3"
        >
          <div
            class="flex min-w-0 flex-wrap gap-2"
            role="toolbar"
            :aria-label="t('projects.eyebrow')"
          >
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              :aria-pressed="activeCategory === category.id"
              :class="[
                'inline-flex max-w-full items-center justify-center rounded-full px-4 py-2 text-center text-caption font-medium uppercase leading-snug tracking-[0.12em] transition-colors duration-500 [overflow-wrap:anywhere] sm:px-5 sm:py-2.5 sm:tracking-[0.16em]',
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

        <!-- «Остальные проекты» lives on the same screen as the first three cards -->
        <button
          v-if="restProjects.length"
          type="button"
          class="portfolio-more group mt-6 flex w-full items-center justify-between gap-6 border-t border-[var(--border-color)] pt-5 text-start"
          :aria-expanded="expanded"
          aria-controls="more-projects-grid"
          @click="toggleExpanded"
        >
          <span
            id="more-projects-title"
            class="font-display text-h4 text-ivory transition-colors duration-500 group-hover:text-brass-light lg:text-h3"
          >
            {{ t('ui.projectsMoreTitle') }}
            <span class="ms-2 align-super text-caption tracking-[0.12em] text-ivory-subtle">{{ restProjects.length }}</span>
          </span>

          <span class="inline-flex shrink-0 items-center gap-4 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ expanded ? t('ui.projectsLessAction') : t('ui.projectsMoreAction') }}
            <span
              :class="[
                'grid h-12 w-12 place-items-center rounded-full border border-brass text-base text-brass transition-all duration-700 ease-out-expo group-hover:bg-brass group-hover:text-ink',
                expanded ? 'rotate-180' : 'group-hover:translate-y-0.5'
              ]"
              aria-hidden="true"
            >↓</span>
          </span>
        </button>
      </div>
    </section>

    <!-- Remaining projects: opened from the «Остальные проекты» row on the first screen -->
    <section
      v-if="expanded && restProjects.length"
      id="more-projects"
      class="shell pb-section pt-10"
      aria-labelledby="more-projects-title"
    >
      <TransitionGroup
        id="more-projects-grid"
        tag="div"
        name="cards-rise"
        appear
        class="grid gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3"
      >
        <div
          v-for="(project, index) in restProjects"
          :key="project.id"
          :style="{ '--d': `${(index % 3) * 110}ms` }"
        >
          <ProjectCard
            :project="project"
            :index="index + previewProjects.length"
          />
        </div>
      </TransitionGroup>
    </section>
  </div>
</template>

<style scoped>
.cards-rise-enter-active {
  transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: var(--d, 0ms);
}
.cards-rise-enter-from {
  opacity: 0;
  transform: translateY(48px);
}
@media (prefers-reduced-motion: reduce) {
  .cards-rise-enter-active { transition: none; }
}
</style>
