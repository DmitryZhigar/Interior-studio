<script setup lang="ts">
const { t, categoryName, localized } = useLocale()
definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

const { data: projects, refresh } = await useFetch('/api/projects', {
  query: { includeDrafts: '1' }
})

const error = ref('')
const isDeleting = ref(false)
const projectToDelete = ref<any | null>(null)
const busyId = ref<number | null>(null)

const list = computed(() => projects.value || [])

const canMove = (project: { id: number, featured?: boolean }, delta: number) => {
  const index = list.value.findIndex(item => item.id === project.id)
  const target = index + delta

  if (index < 0 || target < 0 || target >= list.value.length) {
    return false
  }

  return Boolean(list.value[index]?.featured) === Boolean(list.value[target]?.featured)
}

const moveProject = async (project: { id: number }, delta: number) => {
  if (!canMove(project, delta) || busyId.value !== null) {
    return
  }

  const next = [...list.value]
  const index = next.findIndex(item => item.id === project.id)
  const [item] = next.splice(index, 1)
  next.splice(index + delta, 0, item!)

  error.value = ''
  busyId.value = project.id

  try {
    await $fetch('/api/projects/reorder', {
      method: 'POST',
      body: { orderedIds: next.map(item => item.id) }
    })
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.reorder'))
  } finally {
    busyId.value = null
  }
}

const togglePublished = async (project: { id: number, published?: boolean }) => {
  if (busyId.value !== null) {
    return
  }

  error.value = ''
  busyId.value = project.id

  try {
    await $fetch(`/api/projects/${project.id}/order`, {
      method: 'PATCH',
      body: { published: project.published === false }
    })
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.updateProject'))
  } finally {
    busyId.value = null
  }
}

const toggleFeatured = async (project: { id: number, featured?: boolean, sortOrder?: number }) => {
  if (busyId.value !== null) {
    return
  }

  const featured = !project.featured
  const featuredOrders = list.value
    .filter(item => item.featured && item.id !== project.id)
    .map(item => Number(item.sortOrder) || 0)
  const sortOrder = featured && featuredOrders.length
    ? Math.min(...featuredOrders) - 1
    : Number(project.sortOrder) || 0

  error.value = ''
  busyId.value = project.id

  try {
    await $fetch(`/api/projects/${project.id}/order`, {
      method: 'PATCH',
      body: { featured, sortOrder }
    })
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.reorder'))
  } finally {
    busyId.value = null
  }
}

const askDeleteProject = (project: any) => {
  projectToDelete.value = project
}

const cancelDeleteProject = () => {
  if (!isDeleting.value) {
    projectToDelete.value = null
  }
}

const deleteProject = async () => {
  if (!projectToDelete.value) {
    return
  }

  try {
    isDeleting.value = true

    await $fetch(`/api/projects/${projectToDelete.value.id}`, {
      method: 'DELETE'
    })

    await refresh()
    projectToDelete.value = null
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.deleteProject'))
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <NuxtLink to="/admin/" class="group mb-8 flex w-fit items-center gap-2 text-caption uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light" style="--i: 0">
        <span class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1" aria-hidden="true">←</span>
        {{ t('admin.backToDashboard') }}
      </NuxtLink>
      <div class="mb-12 flex flex-wrap items-end justify-between gap-6" style="--i: 1">
        <div>
          <p class="eyebrow eyebrow--line mb-5">
            {{ t('admin.eyebrow') }}
          </p>
          <h1 class="heading-2 text-ivory">
            {{ t('admin.projects') }}
          </h1>
        </div>
        <NuxtLink
          to="/admin/projects/create"
          class="btn-primary"
        >
          {{ t('admin.newProject') }}
          <span class="btn-arrow" aria-hidden="true">→</span>
        </NuxtLink>
      </div>

      <p class="mb-8 max-w-2xl text-body text-ivory-muted" style="--i: 1">
        {{ t('admin.orderLead') }}
      </p>

      <p
        v-if="error"
        class="mb-8 text-caption text-red-400"
        role="alert"
      >
        {{ error }}
      </p>

      <div style="--i: 2">
        <TransitionGroup
          name="admin-list"
          tag="ul"
          class="space-y-4"
        >
          <li
            v-for="project in projects"
            :key="project.id"
            class="admin-card admin-card--link group flex flex-col gap-5 p-5 lg:flex-row lg:flex-wrap lg:items-center lg:p-6"
          >
            <div class="h-24 w-full shrink-0 overflow-hidden sm:w-36">
              <img
                :src="project.coverImage"
                alt=""
                class="h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105"
              >
            </div>
            <div class="min-w-[14rem] flex-1 basis-full sm:basis-[18rem]">
              <div class="mb-2 flex flex-wrap items-center gap-2">
                <p class="eyebrow">
                  {{ categoryName(project.category) || t('admin.noCategory') }}
                  <span class="text-ivory-subtle">· {{ t('admin.photoCount', { n: project._count?.images ?? 0 }) }}</span>
                </p>
                <span
                  class="rounded-full border px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.14em]"
                  :class="project.published === false
                    ? 'border-white/20 text-ivory-muted'
                    : 'border-brass/50 text-brass-light'"
                >
                  {{ project.published === false ? t('admin.statusDraft') : t('admin.statusPublished') }}
                </span>
              </div>
              <h2 class="font-display text-h3 leading-tight text-ivory [overflow-wrap:anywhere] sm:line-clamp-2">
                {{ localized(project, 'title') }}
              </h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="grid h-9 w-9 place-items-center rounded-full text-ivory-muted transition hover:bg-white/5 hover:text-brass-light disabled:cursor-not-allowed disabled:opacity-30"
                :disabled="!canMove(project, -1) || busyId !== null"
                :aria-label="t('admin.moveUp')"
                @click="moveProject(project, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="grid h-9 w-9 place-items-center rounded-full text-ivory-muted transition hover:bg-white/5 hover:text-brass-light disabled:cursor-not-allowed disabled:opacity-30"
                :disabled="!canMove(project, 1) || busyId !== null"
                :aria-label="t('admin.moveDown')"
                @click="moveProject(project, 1)"
              >
                ↓
              </button>
              <button
                type="button"
                class="inline-flex items-center rounded-full border px-3 py-2 text-caption font-medium uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                :class="project.featured
                  ? 'border-brass bg-brass/15 text-brass-light'
                  : 'border-[var(--border-strong)] text-ivory-muted hover:border-brass hover:text-ivory'"
                :aria-pressed="Boolean(project.featured)"
                :disabled="busyId !== null"
                @click="toggleFeatured(project)"
              >
                {{ project.featured ? t('admin.featuredOn') : t('admin.featuredOff') }}
              </button>
              <button
                type="button"
                class="inline-flex items-center rounded-full border px-3 py-2 text-caption font-medium uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                :class="project.published === false
                  ? 'border-[var(--border-strong)] text-ivory-muted hover:border-brass hover:text-ivory'
                  : 'border-brass/40 text-brass-light'"
                :disabled="busyId !== null"
                @click="togglePublished(project)"
              >
                {{ project.published === false ? t('admin.publish') : t('admin.unpublish') }}
              </button>
            </div>
            <div class="flex shrink-0 items-center gap-3">
              <NuxtLink
                :to="`/admin/projects/${project.id}`"
                class="btn-ghost"
              >
                {{ t('admin.edit') }}
              </NuxtLink>
              <button
                type="button"
                class="admin-btn-danger"
                @click="askDeleteProject(project)"
              >
                {{ t('admin.delete') }}
              </button>
            </div>
          </li>
        </TransitionGroup>
      </div>
    </div>

    <ConfirmDialog
      :open="Boolean(projectToDelete)"
      :title="t('admin.deleteProjectTitle')"
      :message="t('admin.deleteProjectMessage', { name: localized(projectToDelete, 'title') })"
      :confirm-label="t('admin.yes')"
      :cancel-label="t('admin.no')"
      :pending="isDeleting"
      @confirm="deleteProject"
      @cancel="cancelDeleteProject"
    />
  </section>
</template>
