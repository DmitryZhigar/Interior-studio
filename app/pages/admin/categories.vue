<script setup lang="ts">
const { t } = useLocale()

definePageMeta({
  middleware: 'admin'
})

const { data: categories, refresh } = await useFetch('/api/categories')

const form = ref({
  name: '',
  description: ''
})

const error = ref('')
const isCreating = ref(false)
const isDeleting = ref(false)
const categoryToDelete = ref<any | null>(null)

const createCategory = async () => {
  error.value = ''

  if (!form.value.name) {
    error.value = t('admin.errors.categoryRequired')
    return
  }

  try {
    isCreating.value = true

    await $fetch('/api/categories/create', {
      method: 'POST',
      body: form.value
    })

    form.value.name = ''
    form.value.description = ''

    refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.createCategory'))
  } finally {
    isCreating.value = false
  }

}

const askDeleteCategory = (category: any) => {
  categoryToDelete.value = category
}

const cancelDeleteCategory = () => {
  if (!isDeleting.value) {
    categoryToDelete.value = null
  }
}

const deleteCategory = async () => {
  if (!categoryToDelete.value) {
    return
  }

  try {
    isDeleting.value = true

    await $fetch(`/api/categories/${categoryToDelete.value.id}`, {
      method: 'DELETE'
    })

    await refresh()
    categoryToDelete.value = null
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.deleteCategory'))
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
      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        {{ t('admin.eyebrow') }}
      </p>
      <h1 class="heading-2 mb-12 text-ivory" style="--i: 1">
        {{ t('admin.categories') }}
      </h1>

      <!-- NEW CATEGORY -->
      <form
        class="admin-card mb-10 p-8 sm:p-10"
        style="--i: 2"
        @submit.prevent="createCategory"
      >
        <p class="eyebrow eyebrow--line mb-6">
          {{ t('admin.newCategory') }}
        </p>
        <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <label class="admin-field">
            <span class="admin-label">{{ t('admin.categoryName') }}</span>
            <input
              v-model="form.name"
              type="text"
              :placeholder="t('admin.categoryNamePlaceholder')"
              class="admin-input"
            >
          </label>
          <label class="admin-field">
            <span class="admin-label">{{ t('admin.categoryDescription') }}</span>
            <textarea
              v-model="form.description"
              :placeholder="t('admin.categoryDescriptionPlaceholder')"
              rows="1"
              class="admin-input resize-none"
            />
          </label>
        </div>
        <div class="mt-8 flex flex-wrap items-center gap-5">
          <button
            type="submit"
            :disabled="isCreating"
            class="btn-primary"
          >
            {{ isCreating ? t('admin.adding') : t('admin.add') }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </button>
          <p
            v-if="error"
            class="text-caption text-red-400"
            role="alert"
          >
            {{ error }}
          </p>
        </div>
      </form>

      <!-- LIST -->
      <div style="--i: 3">
        <TransitionGroup
          name="admin-list"
          tag="ul"
          class="divide-y divide-[var(--border-color)] border-y border-[var(--border-color)]"
        >
          <li
            v-for="category in categories"
            :key="category.id"
            class="group flex items-start justify-between gap-6 py-6 transition-colors duration-500 hover:bg-white/[0.02]"
          >
            <div>
              <h3 class="font-display text-h4 text-ivory transition-colors duration-500 group-hover:text-brass-light">
                {{ category.name }}
              </h3>
              <p
                v-if="category.description"
                class="mt-1 max-w-xl text-body text-ivory-muted"
              >
                {{ category.description }}
              </p>
            </div>
            <button
              type="button"
              class="admin-link-danger shrink-0 pt-2"
              @click="askDeleteCategory(category)"
            >
              {{ t('admin.delete') }}
            </button>
          </li>
        </TransitionGroup>
      </div>
    </div>

    <ConfirmDialog
      :open="Boolean(categoryToDelete)"
      :title="t('admin.deleteCategoryTitle')"
      :message="t('admin.deleteCategoryMessage', { name: categoryToDelete?.name || '' })"
      :confirm-label="t('admin.yes')"
      :cancel-label="t('admin.no')"
      :pending="isDeleting"
      @confirm="deleteCategory"
      @cancel="cancelDeleteCategory"
    />
  </section>
</template>
