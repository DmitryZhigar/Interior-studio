<script setup lang="ts">
const { t } = useLocale()
const { data: projects } = await useFetch('/api/projects')

const allCategory = '__all'
const activeCategory = ref(allCategory)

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

const countFor = (id: string) => {
  if (!projects.value) return 0
  if (id === allCategory) return projects.value.length
  return projects.value.filter(project => project.category?.name === id).length
}

const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <div class="shell">
    <!-- HEADER -->
    <header class="mb-16 grid gap-10 lg:mb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
      <div v-reveal="{ stagger: true }">
        <p
          class="eyebrow eyebrow--line mb-6"
          data-reveal
        >
          {{ t('projects.eyebrow') }}
        </p>

        <h1
          class="heading-display text-ivory"
          data-reveal
        >
          {{ t('projects.title') }}<sup class="ml-3 align-super font-display text-h3 italic text-brass">{{ pad(projects?.length || 0) }}</sup>
        </h1>
      </div>

      <p
        v-reveal="{ delay: 0.15 }"
        class="max-w-md text-lead text-ivory-muted"
      >
        {{ t('ui.projectsLead') }}
      </p>
    </header>

    <!-- FILTER -->
    <div
      v-reveal
      class="mb-14 border-y border-[var(--border-color)] py-4"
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
            'group relative inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-caption font-medium uppercase tracking-[0.16em] transition-colors duration-500',
            activeCategory === category.id
              ? 'bg-ivory text-ink'
              : 'text-ivory-muted hover:bg-white/[0.06] hover:text-ivory'
          ]"
          @click="activeCategory = category.id"
        >
          {{ category.label }}
          <span
            :class="[
              'font-display text-[1.1rem] leading-none normal-case italic tracking-normal',
              activeCategory === category.id ? 'text-brass-deep' : 'text-brass/70'
            ]"
          >{{ pad(countFor(category.id)) }}</span>
        </button>
      </div>
    </div>

    <!-- GRID -->
    <TransitionGroup
      v-if="filteredProjects.length"
      tag="div"
      name="grid"
      class="relative grid gap-x-8 gap-y-16 md:grid-cols-2 xl:grid-cols-3"
    >
      <div
        v-for="(project, index) in filteredProjects"
        :key="project.id"
        :class="index % 3 === 1 ? 'xl:mt-16' : ''"
      >
        <ProjectCard
          :project="project"
          :index="index"
        />
      </div>
    </TransitionGroup>

    <p
      v-else
      class="py-24 text-center font-display text-h3 italic text-ivory-muted"
    >
      {{ t('ui.empty') }}
    </p>
  </div>
</template>

<style scoped>
.grid-move,
.grid-enter-active,
.grid-leave-active {
  transition: opacity 0.6s var(--ease-out-expo), transform 0.8s var(--ease-out-expo);
}

.grid-enter-from,
.grid-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.98);
}

.grid-leave-active {
  transition: none;
  position: absolute;
  opacity: 0;
}
</style>
