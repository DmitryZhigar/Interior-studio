<script setup lang="ts">
const { t, categoryName, localized } = useLocale()

definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

const { data: categories, refresh } = await useFetch('/api/categories')

const form = ref({
  name: '',
  description: ''
})

// name/description per language: RU in the base fields, EN/HE/KA in translations
const translations = ref<Record<string, Record<string, string>>>({})
const categoryFields = computed(() => [
  { key: 'name', label: t('admin.categoryName'), placeholder: t('admin.categoryNamePlaceholder'), max: 40 },
  { key: 'description', label: t('admin.categoryDescription'), placeholder: t('admin.categoryDescriptionPlaceholder'), rows: 2, max: 300 }
])

// null = creating a new category, otherwise the category being edited
const editing = ref<any | null>(null)
const formKey = ref(0)

const resetForm = () => {
  form.value = { name: '', description: '' }
  translations.value = {}
  editing.value = null
  formKey.value++
}

const startEdit = (category: any) => {
  editing.value = category
  form.value = { name: category.name || '', description: category.description || '' }
  translations.value = JSON.parse(JSON.stringify(category.translations || {}))
  formKey.value++
  error.value = ''
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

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

    const body = { ...form.value, translations: translations.value }

    if (editing.value) {
      await $fetch(`/api/categories/${editing.value.id}`, { method: 'PUT', body })
    } else {
      await $fetch('/api/categories/create', { method: 'POST', body })
    }

    resetForm()
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t(editing.value ? 'admin.errors.updateCategory' : 'admin.errors.createCategory'))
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
          {{ editing ? t('admin.editCategory') : t('admin.newCategory') }}
        </p>
        <AdminTranslationTabs
          :key="formKey"
          :base="form"
          :translations="translations"
          :fields="categoryFields"
        />
        <div class="mt-8 flex flex-wrap items-center gap-5">
          <button
            type="submit"
            :disabled="isCreating"
            class="btn-primary"
          >
            {{ isCreating ? (editing ? t('admin.saving') : t('admin.adding')) : (editing ? t('admin.saveChanges') : t('admin.add')) }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </button>
          <button
            v-if="editing"
            type="button"
            class="btn-ghost"
            @click="resetForm"
          >
            {{ t('admin.cancel') }}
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
                {{ categoryName(category) }}
              </h3>
              <p
                v-if="localized(category, 'description')"
                class="mt-1 max-w-xl text-body text-ivory-muted"
              >
                {{ localized(category, 'description') }}
              </p>
            </div>
            <div class="flex shrink-0 items-center gap-6 pt-2">
              <button
                type="button"
                class="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ivory-muted transition-colors duration-500 hover:text-brass-light"
                @click="startEdit(category)"
              >
                {{ t('admin.edit') }}
              </button>
              <button
                type="button"
                class="admin-link-danger"
                @click="askDeleteCategory(category)"
              >
                {{ t('admin.delete') }}
              </button>
            </div>
          </li>
        </TransitionGroup>
      </div>
    </div>

    <ConfirmDialog
      :open="Boolean(categoryToDelete)"
      :title="t('admin.deleteCategoryTitle')"
      :message="t('admin.deleteCategoryMessage', { name: categoryName(categoryToDelete) })"
      :confirm-label="t('admin.yes')"
      :cancel-label="t('admin.no')"
      :pending="isDeleting"
      @confirm="deleteCategory"
      @cancel="cancelDeleteCategory"
    />
  </section>
</template>
