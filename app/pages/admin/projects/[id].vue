<script setup lang="ts">
const { t, categoryName } = useLocale()

definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

const route = useRoute()

const router = useRouter()

const { data: categories } = await useFetch('/api/categories')

const { data: project } = await useFetch<any>(
  `/api/projects/${route.params.id}`
)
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

type GalleryItem = { id: number | null, url: string }

const galleryImages = ref<GalleryItem[]>([])
const galleryBusy = ref(false)

// title/description per language: RU in the base fields, EN/HE/KA in translations
const translations = ref<Record<string, Record<string, string>>>({})
const projectFields = computed(() => [
  { key: 'title', label: t('admin.name'), placeholder: t('admin.projectTitle'), max: 100 },
  { key: 'description', label: t('admin.description'), placeholder: t('admin.projectDescriptionPlaceholder'), rows: 6, max: 4000, hint: t('admin.paragraphHint') }
])

watch(() => project.value?.id, () => {

  if (!project.value) {
    return
  }

  form.value = {

    title: project.value?.title || '',

    slug: project.value?.slug || '',

    description: project.value?.description || '',

    coverImage: project.value?.coverImage || '',

    categoryId: project.value?.categoryId || '',

    featured: Boolean(project.value?.featured),

    published: project.value?.published !== false,

    sortOrder: Number.isInteger(project.value?.sortOrder) ? project.value.sortOrder : 0

  }

  translations.value = JSON.parse(JSON.stringify(project.value?.translations || {}))

  galleryImages.value = (project.value.images || []).map((image: { id: number, url: string }) => ({
    id: image.id,
    url: image.url
  }))
}, { immediate: true })

const saveError = ref('')
const isSaving = ref(false)

const updateProject = async () => {
  saveError.value = ''

  try {
    isSaving.value = true

    await $fetch(`/api/projects/${route.params.id}/update`, {
      method: 'PUT',
      body: {
        ...form.value,
        translations: translations.value,
        galleryImages: galleryImages.value.map(image => image.url)
      }
    })

    router.push('/admin/projects')
  } catch (requestError: any) {
    saveError.value = getRequestErrorMessage(requestError, t('admin.errors.updateProject'))
  } finally {
    isSaving.value = false
  }
}
const storedImageIds = () =>
  (project.value?.images || []).map((image: { id: number }) => image.id)

const moveGalleryImage = async (index: number, delta: number) => {
  const target = index + delta

  if (target < 0 || target >= galleryImages.value.length || galleryBusy.value) {
    return
  }

  const previous = galleryImages.value.map(image => ({ ...image }))
  const next = previous.map(image => ({ ...image }))
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item!)
  galleryImages.value = next

  const ids = next.map(image => image.id)
  const stored = storedImageIds()
  const unique = new Set(ids)
  const canPersist = ids.every((id): id is number => typeof id === 'number')
    && unique.size === ids.length
    && unique.size === stored.length
    && stored.every((id: number) => unique.has(id))

  if (!canPersist) {
    return
  }

  galleryBusy.value = true
  saveError.value = ''

  try {
    await $fetch(`/api/projects/${route.params.id}/images/reorder`, {
      method: 'POST',
      body: { orderedIds: ids }
    })

    const current = project.value
    if (current?.images) {
      try {
        const byId = new Map(current.images.map((image: { id: number }) => [image.id, image]))
        current.images = ids.map((id: number, sortOrder: number) => ({ ...byId.get(id), sortOrder }))
      } catch {
        // The database order is already saved. A stale local cache must not undo the move.
      }
    }
  } catch (requestError: any) {
    galleryImages.value = previous
    saveError.value = getRequestErrorMessage(requestError, t('admin.errors.reorderGallery'))
  } finally {
    galleryBusy.value = false
  }
}

const uploadGalleryImage = async (event: Event, index: number) => {
  const file = (event.target as HTMLInputElement).files?.[0]

  if (!file) {
    return
  }

  const formData = new FormData()
  formData.append('file', file)
  saveError.value = ''

  try {
    const response = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: formData
    })

    const current = galleryImages.value[index]
    if (current) {
      current.url = response.url
    }
  } catch (requestError: any) {
    saveError.value = getRequestErrorMessage(requestError, t('admin.errors.uploadGallery'))
  }
}

const uploadCoverImage = async (event: Event) => {

  const file = (event.target as HTMLInputElement).files?.[0]

  if (!file) {
    return
  }

  const formData = new FormData()
  formData.append('file', file)
  saveError.value = ''

  try {
    const response = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: formData
    })

    form.value.coverImage = response.url
  } catch (requestError: any) {
    saveError.value = getRequestErrorMessage(requestError, t('admin.errors.uploadCover'))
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
        {{ t('admin.editProject') }}
      </h1>

      <form class="admin-card space-y-8 p-8 sm:p-12" style="--i: 2" @submit.prevent="updateProject">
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

        <!-- COVER -->
        <div class="admin-field space-y-4">
          <span class="admin-label">{{ t('admin.cover') }}</span>
          <input v-model="form.coverImage" type="text" :placeholder="t('admin.imageUrl')" class="admin-input">
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" class="admin-file block w-full" @change="uploadCoverImage">
          <div v-if="form.coverImage" class="overflow-hidden border border-[var(--border-color)]">
            <img :src="form.coverImage" alt="" class="h-72 w-full object-cover">
          </div>
        </div>

        <!-- GALLERY -->
        <div class="space-y-4">
          <span class="admin-label">{{ t('admin.gallery') }}</span>
          <p class="text-sm text-ivory-muted">{{ t('admin.galleryOrderHint') }}</p>
          <TransitionGroup name="admin-list" tag="div" class="space-y-4">
            <div
              v-for="(image, index) in galleryImages"
              :key="image.id ?? `new-${index}`"
              class="flex flex-col gap-4 border border-[var(--border-color)] bg-ink/40 p-4 transition-colors duration-500 hover:border-brass/40 sm:flex-row sm:items-center"
            >
              <img v-if="image.url" :src="image.url" alt="" class="h-24 w-24 shrink-0 object-cover">
              <div v-else class="grid h-24 w-24 shrink-0 place-items-center border border-dashed border-[var(--border-strong)] text-caption text-ivory-subtle">{{ t('admin.noPhoto') }}</div>
              <div class="min-w-0 flex-1 space-y-3">
                <input v-model="image.url" type="text" :placeholder="t('admin.imageUrl')" class="admin-input">
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" class="admin-file block w-full" @change="uploadGalleryImage($event, index)">
              </div>
              <div class="flex shrink-0 items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  class="grid h-9 w-9 place-items-center rounded-full text-ivory-muted transition hover:bg-white/5 hover:text-brass-light disabled:cursor-not-allowed disabled:opacity-30"
                  :disabled="index === 0 || galleryBusy"
                  :aria-label="t('admin.galleryMoveUp')"
                  @click="moveGalleryImage(index, -1)"
                >
                  ↑
                </button>
                <button
                  type="button"
                  class="grid h-9 w-9 place-items-center rounded-full text-ivory-muted transition hover:bg-white/5 hover:text-brass-light disabled:cursor-not-allowed disabled:opacity-30"
                  :disabled="index === galleryImages.length - 1 || galleryBusy"
                  :aria-label="t('admin.galleryMoveDown')"
                  @click="moveGalleryImage(index, 1)"
                >
                  ↓
                </button>
                <button type="button" class="admin-link-danger" @click="galleryImages.splice(index, 1)">
                  {{ t('admin.remove') }}
                </button>
              </div>
            </div>
          </TransitionGroup>
          <button type="button" class="btn-ghost" @click="galleryImages.push({ id: null, url: '' })">
            + {{ t('admin.addGalleryImage') }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-5 border-t border-[var(--border-color)] pt-8">
          <button type="submit" :disabled="isSaving" class="btn-primary">
            {{ isSaving ? t('admin.saving') : t('admin.saveChanges') }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </button>
          <NuxtLink to="/admin/projects" class="btn-ghost">{{ t('admin.cancel') }}</NuxtLink>
          <p v-if="saveError" class="text-caption text-red-400" role="alert">{{ saveError }}</p>
        </div>
      </form>
    </div>
  </section>
</template>
