<script setup lang="ts">
const { t, categoryName } = useLocale()
const { data: projects } = await useFetch('/api/projects')

const allCategory = '__all'
const activeCategory = ref(allCategory)

const categories = computed(() => {
  if (!projects.value) {
    return [{ id: allCategory, label: t('projects.all') }]
  }

  const existingCategories = new Map<string, string>()
  for (const project of projects.value) {
    if (project.category && !existingCategories.has(project.category.name)) {
      existingCategories.set(project.category.name, categoryName(project.category))
    }
  }

  return [
    { id: allCategory, label: t('projects.all') },
    ...[...existingCategories].map(([id, label]) => ({ id, label }))
  ]
})

const filteredProjects = computed(() => {
  if (!projects.value) return []
  if (activeCategory.value === allCategory) return projects.value
  return projects.value.filter(
    project => project.category && project.category.name === activeCategory.value
  )
})
</script>

<template>
  <div class="shell">
    <header class="mb-10 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end">
      <div>
        <p class="eyebrow mb-4">{{ t('projects.eyebrow') }}</p>
        <h1 class="heading-1 text-ivory">{{ t('projects.title') }}</h1>
      </div>
      <p class="max-w-md text-body text-ivory-muted">{{ t('ui.projectsLead') }}</p>
    </header>

    <div
      class="mb-8 flex min-w-0 flex-wrap gap-2"
      role="toolbar"
      :aria-label="t('projects.eyebrow')"
    >
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        :aria-pressed="activeCategory === category.id"
        :class="[
          'inline-flex max-w-full items-center justify-center rounded-btn px-4 py-2 text-center text-[0.6875rem] font-bold uppercase tracking-[0.14em] transition-colors',
          activeCategory === category.id
            ? 'bg-accent text-ivory'
            : 'border border-[var(--border-color)] text-ivory-muted hover:text-ivory'
        ]"
        @click="activeCategory = category.id"
      >
        {{ category.label }}
      </button>
    </div>

    <div
      v-if="filteredProjects.length"
      class="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      <ProjectCard
        v-for="(project, index) in filteredProjects"
        :key="project.id"
        :project="project"
        :index="index"
      />
    </div>

    <p
      v-else
      class="py-16 text-center text-ivory-muted"
    >
      {{ t('ui.empty') }}
    </p>
  </div>
</template>
