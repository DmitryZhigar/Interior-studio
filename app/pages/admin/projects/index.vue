<script setup lang="ts">
const { t, categoryName, localized } = useLocale()
definePageMeta({
  middleware: 'admin'
})

const { data: projects, refresh } = await useFetch('/api/projects')

const error = ref('')
const isDeleting = ref(false)
const projectToDelete = ref<any | null>(null)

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
            class="admin-card admin-card--link group flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6"
          >
            <div class="h-24 w-full shrink-0 overflow-hidden sm:w-36">
              <img
                :src="project.coverImage"
                alt=""
                class="h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105"
              >
            </div>
            <div class="min-w-0 flex-1">
              <p class="eyebrow mb-2">
                {{ categoryName(project.category) || t('admin.noCategory') }}
              </p>
              <h2 class="truncate font-display text-h3 text-ivory">
                {{ localized(project, 'title') }}
              </h2>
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
