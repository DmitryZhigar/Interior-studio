<script setup lang="ts">
const { t, categoryName } = useLocale()
import { ref } from 'vue'
const router = useRouter()
const { data: categories } = await useFetch('/api/categories')
definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

const form = ref({
  title: '',
  slug: '',
  description: '',
  coverImage: '',
  categoryId: '',
  featured: false,
  published: true,
  sortOrder: 0
})
const galleryImages = ref<string[]>([])

// title/description per language: RU in the base fields, EN/HE/KA in translations
const translations = ref<Record<string, Record<string, string>>>({})
const projectFields = computed(() => [
  { key: 'title', label: t('admin.name'), placeholder: t('admin.projectTitle'), max: 100 },
  { key: 'description', label: t('admin.description'), placeholder: t('admin.projectDescriptionPlaceholder'), rows: 6, max: 4000, hint: t('admin.paragraphHint') }
])
const error = ref('')
const isSaving = ref(false)
const isUploading = ref(false)

const createProject = async () => {
  error.value = ''

  try {
    isSaving.value = true

    const project = await $fetch<{ id: number }>('/api/projects/create', {
      method: 'POST',
      body: { ...form.value, translations: translations.value }
    })

    for (const [index, image] of galleryImages.value.entries()) {
      await $fetch(`/api/projects/${project.id}/images`, {
        method: 'POST',
        body: {
          url: image,
          sortOrder: index
        }
      })
    }

    router.push('/admin/projects')
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.createProject'))
  } finally {
    isSaving.value = false
  }


}
const uploadImage = async (event: Event) => {
  error.value = ''

  const target = event.target as HTMLInputElement

  if (!target.files?.length) {
    return
  }

  const file = target.files[0]!

  const formData = new FormData()

  formData.append('file', file)

  try {
    isUploading.value = true

    const response = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: formData
    })

    form.value.coverImage = response.url
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.uploadCover'))
  } finally {
    isUploading.value = false
  }

}

const uploadGalleryImage = async (event: Event) => {
  error.value = ''

  const target = event.target as HTMLInputElement

  if (!target.files?.length) {
    return
  }

  const file = target.files[0]!

  const formData = new FormData()

  formData.append('file', file)

  try {
    isUploading.value = true

    const response = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: formData
    })

    galleryImages.value.push(response.url)
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.errors.uploadGallery'))
  } finally {
    isUploading.value = false
  }

}
</script>

<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <NuxtLink to="/admin/projects" class="group mb-8 flex w-fit items-center gap-2 text-caption uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light" style="--i: 0">
        <span class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1" aria-hidden="true">←</span>
        {{ t('admin.allProjects') }}
      </NuxtLink>
      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        {{ t('admin.eyebrow') }}
      </p>
      <h1 class="heading-2 mb-12 text-ivory" style="--i: 1">
        {{ t('admin.newProject') }}
      </h1>

      <form class="admin-card space-y-8 p-8 sm:p-12" style="--i: 2" @submit.prevent="createProject">
        <AdminTranslationTabs :base="form" :translations="translations" :fields="projectFields" />

        <div class="grid gap-8 md:grid-cols-2">
          <label class="admin-field block">
            <span class="admin-label">{{ t('admin.slug') }}</span>
            <input v-model="form.slug" type="text" placeholder="naprimer-villa" class="admin-input">
          </label>
          <label class="admin-field block">
            <span class="admin-label">{{ t('admin.category') }}</span>
            <select v-model="form.categoryId" class="admin-input">
              <option value="">{{ t('admin.noCategory') }}</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ categoryName(category) }}
              </option>
            </select>
          </label>
        </div>

        <div class="grid gap-8 md:grid-cols-2">
          <label class="admin-field flex cursor-pointer items-start gap-4">
            <input v-model="form.featured" type="checkbox" class="mt-1 h-4 w-4 shrink-0 accent-brass">
            <span>
              <span class="admin-label">{{ t('admin.featured') }}</span>
              <span class="mt-2 block text-sm normal-case tracking-normal text-ivory-muted">{{ t('admin.featuredHint') }}</span>
            </span>
          </label>
          <label class="admin-field block">
            <span class="admin-label">{{ t('admin.sortOrder') }}</span>
            <input v-model.number="form.sortOrder" type="number" step="1" inputmode="numeric" class="admin-input">
            <span class="mt-2 block text-sm text-ivory-muted">{{ t('admin.sortOrderHint') }}</span>
          </label>
        </div>

        <label class="admin-field flex cursor-pointer items-start gap-4">
          <input v-model="form.published" type="checkbox" class="mt-1 h-4 w-4 shrink-0 accent-brass">
          <span>
            <span class="admin-label">{{ t('admin.published') }}</span>
            <span class="mt-2 block text-sm normal-case tracking-normal text-ivory-muted">{{ t('admin.publishedHint') }}</span>
          </span>
        </label>

        <div class="grid gap-8 md:grid-cols-2">
          <label class="admin-field block">
            <span class="admin-label">{{ t('admin.cover') }}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" class="admin-file mt-2 block w-full" @change="uploadImage">
          </label>
          <label class="admin-field block">
            <span class="admin-label">{{ t('admin.gallery') }}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple class="admin-file mt-2 block w-full" @change="uploadGalleryImage">
          </label>
        </div>

        <div v-if="form.coverImage || galleryImages.length" class="flex flex-wrap gap-3">
          <img v-if="form.coverImage" :src="form.coverImage" alt="" class="h-24 w-36 border border-brass/50 object-cover">
          <img v-for="(image, index) in galleryImages" :key="index" :src="image" alt="" class="h-24 w-24 border border-[var(--border-color)] object-cover">
        </div>

        <div class="flex flex-wrap items-center gap-5 pt-2">
          <button type="submit" :disabled="isSaving || isUploading" class="btn-primary">
            {{ isSaving ? t('admin.creating') : isUploading ? t('admin.uploading') : t('admin.createProject') }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </button>
          <NuxtLink to="/admin/projects" class="btn-ghost">{{ t('admin.cancel') }}</NuxtLink>
          <p v-if="error" class="text-caption text-red-400" role="alert">{{ error }}</p>
        </div>
      </form>
    </div>
  </section>
</template>
