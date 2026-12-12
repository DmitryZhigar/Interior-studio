<script setup lang="ts">
// Home hero slider: choose project photos (cover or gallery), order them, toggle the «Студия» slide.
const { t, localized, categoryName } = useLocale()

definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

useHead(() => ({ title: `${t('admin.slider.title')} — ${t('admin.eyebrow')}` }))

type PickProject = {
  id: number
  slug: string
  title: string
  translations?: any
  coverImage: string
  category?: any
  images: { id: number, url: string }[]
}
type EditSlide = { key: string, projectId: number, imageUrl: string, active: boolean }

const { data, refresh } = await useFetch<{ max: number, slides: any[], projects: PickProject[] }>('/api/admin/hero-slides')

const max = computed(() => data.value?.max ?? 8)
const projects = computed(() => data.value?.projects ?? [])
const projectById = computed(() => new Map(projects.value.map(p => [p.id, p])))

const studio = ref(true)
const slides = ref<EditSlide[]>([])
const savedSnapshot = ref('')

let uid = 0
const nextKey = () => `k${Date.now()}-${uid++}`

const snapshot = () => JSON.stringify({
  studio: studio.value,
  slides: slides.value.map(({ projectId, imageUrl, active }) => ({ projectId, imageUrl, active }))
})

const loadFrom = (payload: any) => {
  const rows = payload?.slides ?? []
  // nothing configured = default slider, which starts with the studio slide
  studio.value = rows.length === 0 || rows.some((row: any) => row.projectId === null)
  slides.value = rows
    .filter((row: any) => row.projectId !== null)
    .map((row: any) => ({ key: nextKey(), projectId: row.projectId, imageUrl: row.imageUrl, active: row.active }))
  savedSnapshot.value = snapshot()
}

watch(data, value => loadFrom(value), { immediate: true })

const isDirty = computed(() => snapshot() !== savedSnapshot.value)
const used = computed(() => slides.value.length + (studio.value ? 1 : 0))
const isFull = computed(() => used.value >= max.value)

const imagesOf = (project: PickProject) => {
  const urls = [project.coverImage, ...project.images.map(image => image.url)].filter(Boolean)
  return [...new Set(urls)]
}

const isPicked = (projectId: number, url: string) =>
  slides.value.some(slide => slide.projectId === projectId && slide.imageUrl === url)

const togglePick = (projectId: number, url: string) => {
  const index = slides.value.findIndex(slide => slide.projectId === projectId && slide.imageUrl === url)
  if (index >= 0) {
    slides.value.splice(index, 1)
    return
  }
  if (isFull.value) return
  slides.value.push({ key: nextKey(), projectId, imageUrl: url, active: true })
}

const move = (index: number, delta: number) => {
  const target = index + delta
  if (target < 0 || target >= slides.value.length) return
  const list = [...slides.value]
  const [item] = list.splice(index, 1)
  list.splice(target, 0, item!)
  slides.value = list
}

const removeAt = (index: number) => {
  slides.value.splice(index, 1)
}

// ---- drag and drop (native HTML5) ----
const dragIndex = ref<number | null>(null)
const overIndex = ref<number | null>(null)

const onDragStart = (index: number, event: DragEvent) => {
  dragIndex.value = index
  event.dataTransfer?.setData('text/plain', String(index))
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}

const onDragOver = (index: number) => {
  if (dragIndex.value === null) return
  overIndex.value = index
  if (index !== dragIndex.value) {
    move(dragIndex.value, index - dragIndex.value)
    dragIndex.value = index
  }
}

const onDragEnd = () => {
  dragIndex.value = null
  overIndex.value = null
}

// ---- save ----
const isSaving = ref(false)
const error = ref('')
const savedFlash = ref(false)

const save = async () => {
  error.value = ''
  isSaving.value = true
  try {
    const payload = await $fetch('/api/admin/hero-slides', {
      method: 'PUT',
      body: {
        studio: studio.value,
        slides: slides.value.map(({ projectId, imageUrl, active }) => ({ projectId, imageUrl, active }))
      }
    })
    data.value = payload as any
    savedFlash.value = true
    setTimeout(() => (savedFlash.value = false), 2200)
  } catch (requestError: any) {
    error.value = requestError?.statusCode === 401 ? t('admin.slider.authError') : t('admin.slider.saveError')
  } finally {
    isSaving.value = false
  }
}

const resetToDefault = () => {
  studio.value = true
  slides.value = []
}

const projectTitle = (projectId: number) => {
  const project = projectById.value.get(projectId)
  return project ? localized(project, 'title') : ''
}
const projectCategory = (projectId: number) => {
  const project = projectById.value.get(projectId)
  return project?.category ? categoryName(project.category) : ''
}

onMounted(() => {
  if (!data.value) refresh()
})
</script>

<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <NuxtLink to="/admin/" class="group mb-8 flex w-fit items-center gap-2 text-caption uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light" style="--i: 0">
        <span class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1" aria-hidden="true">←</span>
        {{ t('admin.backToDashboard') }}
      </NuxtLink>
      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        {{ t('admin.slider.nav') }}
      </p>
      <div class="mb-10 flex flex-wrap items-end justify-between gap-6" style="--i: 1">
        <h1 class="heading-2 text-ivory">
          {{ t('admin.slider.title') }}
        </h1>
        <NuxtLink
          to="/"
          target="_blank"
          class="text-caption font-semibold uppercase tracking-[0.18em] text-brass-light transition-colors hover:text-ivory"
        >
          {{ t('admin.slider.preview') }} <span class="rtl-mirror inline-block" aria-hidden="true">↗</span>
        </NuxtLink>
      </div>

      <!-- CURRENT SLIDES -->
      <div class="admin-card mb-10 p-6 sm:p-10" style="--i: 2">
        <div class="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <p class="eyebrow eyebrow--line">
            {{ t('admin.slider.slides') }}
          </p>
          <p :class="['text-caption tabular-nums transition-colors duration-500', isFull ? 'text-brass-light' : 'text-ivory-subtle']">
            {{ t('admin.slider.count', { n: used, max }) }} · {{ t('admin.slider.limit', { max }) }}
          </p>
        </div>

        <!-- studio toggle -->
        <label class="slider-toggle mb-6 flex cursor-pointer items-center justify-between gap-6 border-y border-[var(--border-color)] py-5">
          <span class="flex items-center gap-5">
            <img
              src="/images/home-interior-hero-960.webp"
              alt=""
              :class="['h-14 w-24 shrink-0 object-cover transition-opacity duration-500', studio ? 'opacity-100' : 'opacity-35']"
            >
            <span>
              <span class="block font-display text-h4 text-ivory">{{ t('admin.slider.studioToggle') }}</span>
              <span class="mt-1 block text-caption text-ivory-muted">{{ t('admin.slider.studioHint') }}</span>
            </span>
          </span>
          <input
            v-model="studio"
            type="checkbox"
            class="peer sr-only"
            :disabled="!studio && isFull"
          >
          <span class="switch" aria-hidden="true" />
        </label>

        <p
          v-if="!slides.length"
          class="py-8 text-center text-body text-ivory-muted"
        >
          {{ t('admin.slider.empty') }}
        </p>

        <template v-else>
          <p class="mb-4 text-caption text-ivory-subtle">
            {{ t('admin.slider.dragHint') }}
          </p>
          <TransitionGroup
            name="slide-list"
            tag="ol"
            class="space-y-3"
          >
            <li
              v-for="(slide, index) in slides"
              :key="slide.key"
              draggable="true"
              :class="['slide-row group flex items-center gap-4 border border-[var(--border-color)] bg-ink-900/40 p-3 sm:gap-5', { 'is-dragging': dragIndex === index, 'opacity-50': !slide.active }]"
              @dragstart="onDragStart(index, $event)"
              @dragover.prevent="onDragOver(index)"
              @drop.prevent="onDragEnd"
              @dragend="onDragEnd"
            >
              <span class="cursor-grab select-none px-1 text-ivory-subtle transition-colors group-hover:text-brass-light" aria-hidden="true">⠿</span>
              <span class="w-6 shrink-0 text-center font-display text-h4 italic text-ivory-subtle tabular-nums">{{ index + 1 + (studio ? 1 : 0) }}</span>
              <img
                :src="slide.imageUrl"
                alt=""
                class="h-16 w-28 shrink-0 object-cover sm:h-20 sm:w-36"
              >
              <span class="min-w-0 flex-1">
                <span class="block truncate font-display text-h4 text-ivory">{{ projectTitle(slide.projectId) }}</span>
                <span class="mt-1 block text-caption uppercase tracking-[0.16em] text-ivory-subtle">
                  {{ projectCategory(slide.projectId) }}
                  <template v-if="slide.imageUrl === projectById.get(slide.projectId)?.coverImage"> · {{ t('admin.slider.cover') }}</template>
                  <template v-if="!slide.active"> · {{ t('admin.slider.hidden') }}</template>
                </span>
              </span>
              <span class="flex shrink-0 items-center gap-1">
                <button type="button" class="row-btn" :disabled="index === 0" :aria-label="t('admin.slider.up')" :title="t('admin.slider.up')" @click="move(index, -1)">↑</button>
                <button type="button" class="row-btn" :disabled="index === slides.length - 1" :aria-label="t('admin.slider.down')" :title="t('admin.slider.down')" @click="move(index, 1)">↓</button>
                <button type="button" class="row-btn" :aria-label="slide.active ? t('admin.slider.hide') : t('admin.slider.show')" :title="slide.active ? t('admin.slider.hide') : t('admin.slider.show')" @click="slide.active = !slide.active">{{ slide.active ? '◉' : '○' }}</button>
                <button type="button" class="row-btn row-btn--danger" :aria-label="t('admin.slider.remove')" :title="t('admin.slider.remove')" @click="removeAt(index)">✕</button>
              </span>
            </li>
          </TransitionGroup>
        </template>

        <!-- save bar -->
        <div class="mt-8 flex flex-wrap items-center gap-5">
          <button
            type="button"
            class="btn-primary"
            :disabled="isSaving || !isDirty"
            @click="save"
          >
            {{ isSaving ? t('admin.saving') : t('admin.slider.save') }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </button>
          <button
            v-if="slides.length || !studio"
            type="button"
            class="btn-ghost"
            @click="resetToDefault"
          >
            {{ t('admin.slider.reset') }}
          </button>
          <Transition name="fade-msg" mode="out-in">
            <p v-if="error" key="e" class="text-caption text-red-400" role="alert">{{ error }}</p>
            <p v-else-if="savedFlash" key="s" class="text-caption text-brass-light" role="status">✓ {{ t('admin.slider.saved') }}</p>
            <p v-else-if="isDirty" key="d" class="text-caption text-ivory-subtle">{{ t('admin.slider.unsaved') }}</p>
          </Transition>
        </div>
      </div>

      <!-- PICKER -->
      <div style="--i: 3">
        <p class="eyebrow eyebrow--line mb-3">
          {{ t('admin.slider.picker') }}
        </p>
        <p class="mb-8 max-w-2xl text-body text-ivory-muted">
          {{ t('admin.slider.pickerHint') }}
        </p>

        <div class="space-y-10">
          <section
            v-for="project in projects"
            :key="project.id"
          >
            <div class="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-color)] pb-3">
              <h2 class="min-w-0 truncate font-display text-h4 text-ivory">
                {{ localized(project, 'title') }}
              </h2>
              <span class="text-caption uppercase tracking-[0.16em] text-ivory-subtle">{{ categoryName(project.category) }} · {{ imagesOf(project).length }}</span>
            </div>
            <p v-if="!imagesOf(project).length" class="text-caption text-ivory-subtle">
              {{ t('admin.slider.noImages') }}
            </p>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
              <button
                v-for="url in imagesOf(project)"
                :key="url"
                type="button"
                :class="['pick group relative aspect-[4/3] overflow-hidden bg-ink-800', { 'is-picked': isPicked(project.id, url), 'is-locked': isFull && !isPicked(project.id, url) }]"
                :aria-pressed="isPicked(project.id, url)"
                :disabled="isFull && !isPicked(project.id, url)"
                @click="togglePick(project.id, url)"
              >
                <img :src="url" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105">
                <span
                  v-if="url === project.coverImage"
                  class="absolute start-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-ivory backdrop-blur"
                >{{ t('admin.slider.cover') }}</span>
                <span class="pick__badge absolute bottom-2 end-2 grid h-7 w-7 place-items-center rounded-full text-xs" aria-hidden="true">
                  {{ isPicked(project.id, url) ? '✓' : '+' }}
                </span>
                <span class="sr-only">{{ isPicked(project.id, url) ? t('admin.slider.added') : t('admin.slider.add') }}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.switch {
  position: relative;
  flex-shrink: 0;
  width: 3rem;
  height: 1.6rem;
  border-radius: 9999px;
  border: 1px solid rgba(198, 164, 122, 0.45);
  background: rgba(255, 255, 255, 0.04);
  transition: background-color 0.4s ease, border-color 0.4s ease;
}
.switch::after {
  content: '';
  position: absolute;
  top: 50%;
  inset-inline-start: 0.2rem;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 9999px;
  background: #A39A8E;
  transform: translateY(-50%);
  transition: inset-inline-start 0.45s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.4s ease;
}
.peer:checked + .switch { background: rgba(198, 164, 122, 0.22); border-color: #C6A47A; }
.peer:checked + .switch::after { inset-inline-start: 1.65rem; background: #DCC3A1; }
.peer:focus-visible + .switch { outline: 1px solid #C6A47A; outline-offset: 3px; }

.slide-row { transition: border-color 0.4s ease, background-color 0.4s ease, opacity 0.4s ease; }
.slide-row:hover { border-color: rgba(198, 164, 122, 0.4); }
.slide-row.is-dragging { border-color: #C6A47A; background: rgba(198, 164, 122, 0.08); }

.row-btn {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border-radius: 9999px;
  color: #A39A8E;
  transition: color 0.3s ease, background-color 0.3s ease;
}
.row-btn:hover:not(:disabled) { color: #DCC3A1; background: rgba(255, 255, 255, 0.05); }
.row-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.row-btn--danger:hover:not(:disabled) { color: #F0C2B1; background: rgba(180, 101, 74, 0.18); }

.pick { outline: 1px solid transparent; outline-offset: -1px; transition: outline-color 0.4s ease, opacity 0.4s ease; }
.pick:hover { outline-color: rgba(198, 164, 122, 0.5); }
.pick.is-picked { outline: 2px solid #C6A47A; outline-offset: -2px; }
.pick.is-locked { opacity: 0.35; cursor: not-allowed; }
.pick__badge {
  background: rgba(18, 16, 14, 0.7);
  color: #EDE6DB;
  border: 1px solid rgba(255, 255, 255, 0.25);
  transition: background-color 0.4s ease, color 0.4s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.pick.is-picked .pick__badge { background: #C6A47A; color: #12100E; border-color: #C6A47A; transform: scale(1.1); }

.slide-list-move,
.slide-list-enter-active,
.slide-list-leave-active { transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease; }
.slide-list-enter-from,
.slide-list-leave-to { opacity: 0; transform: translateY(10px); }

.fade-msg-enter-active,
.fade-msg-leave-active { transition: opacity 0.3s ease; }
.fade-msg-enter-from,
.fade-msg-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .slide-list-move,
  .slide-list-enter-active,
  .slide-list-leave-active,
  .switch::after { transition: none; }
}
</style>
