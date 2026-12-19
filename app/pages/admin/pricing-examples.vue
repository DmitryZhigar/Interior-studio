<script setup lang="ts">
const { t, currentLocale } = useLocale()

definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

useHead(() => ({ title: `${t('admin.pricingExamples.title')} — ${t('admin.eyebrow')}` }))

type PricingExample = {
  tier: 'basic' | '3d-axo' | 'full' | 'maximum'
  configured: boolean
  mode: 'upload' | 'url' | null
  fileName: string | null
  fileSize: number | null
  mimeType: string | null
  externalUrl: string | null
  url: string | null
  updatedAt: string | null
}

const TIER_ORDER = ['basic', '3d-axo', 'full', 'maximum'] as const

const { data, refresh, error: loadError } = await useFetch<PricingExample[]>('/api/admin/pricing-examples', {
  default: () => []
})

const examples = computed(() => {
  const byTier = new Map((data.value || []).map(item => [item.tier, item]))
  return TIER_ORDER.map(tier => byTier.get(tier) || {
    tier,
    configured: false,
    mode: null,
    fileName: null,
    fileSize: null,
    mimeType: null,
    externalUrl: null,
    url: null,
    updatedAt: null
  })
})

const urlDrafts = ref<Record<string, string>>({})
const pendingTier = ref<string | null>(null)
const pendingAction = ref<'upload' | 'url' | 'delete' | null>(null)
const messages = ref<Record<string, { type: 'ok' | 'error', text: string }>>({})
const exampleToDelete = ref<PricingExample | null>(null)
const isDeleting = ref(false)

watch(data, (rows) => {
  for (const row of rows || []) {
    if (urlDrafts.value[row.tier] === undefined) {
      urlDrafts.value[row.tier] = row.externalUrl || ''
    }
  }
}, { immediate: true })

const tierName = (tier: string) => t(`admin.pricingExamples.tiers.${tier}`)

const formatSize = (bytes: number | null) => {
  if (!bytes || bytes < 0) return ''
  if (bytes < 1024) return `${bytes} ${t('admin.pricingExamples.bytes')}`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${t('admin.pricingExamples.kb')}`
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${t('admin.pricingExamples.mb')}`
}

const formatDate = (value: string | null) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat(currentLocale.value.htmlLang, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}

const setMessage = (tier: string, type: 'ok' | 'error', text: string) => {
  messages.value = { ...messages.value, [tier]: { type, text } }
}

const clearMessage = (tier: string) => {
  const next = { ...messages.value }
  delete next[tier]
  messages.value = next
}

const uploadPdf = async (tier: string, event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''

  if (!file) return

  clearMessage(tier)
  pendingTier.value = tier
  pendingAction.value = 'upload'

  const formData = new FormData()
  formData.append('file', file)

  try {
    await $fetch(`/api/admin/pricing-examples/${tier}`, {
      method: 'POST',
      body: formData
    })
    urlDrafts.value[tier] = ''
    await refresh()
    setMessage(tier, 'ok', t('admin.pricingExamples.uploaded'))
  } catch (requestError: any) {
    setMessage(tier, 'error', getRequestErrorMessage(requestError, t('admin.pricingExamples.uploadError')))
  } finally {
    pendingTier.value = null
    pendingAction.value = null
  }
}

const saveUrl = async (tier: string) => {
  const externalUrl = String(urlDrafts.value[tier] || '').trim()

  clearMessage(tier)

  if (!externalUrl) {
    setMessage(tier, 'error', t('admin.pricingExamples.urlRequired'))
    return
  }

  pendingTier.value = tier
  pendingAction.value = 'url'

  try {
    const saved = await $fetch<PricingExample>(`/api/admin/pricing-examples/${tier}`, {
      method: 'POST',
      body: { externalUrl }
    })
    urlDrafts.value[tier] = saved.externalUrl || externalUrl
    await refresh()
    setMessage(tier, 'ok', t('admin.pricingExamples.urlSaved'))
  } catch (requestError: any) {
    setMessage(tier, 'error', getRequestErrorMessage(requestError, t('admin.pricingExamples.urlError')))
  } finally {
    pendingTier.value = null
    pendingAction.value = null
  }
}

const askDelete = (example: PricingExample) => {
  exampleToDelete.value = example
}

const cancelDelete = () => {
  if (!isDeleting.value) exampleToDelete.value = null
}

const deleteExample = async () => {
  if (!exampleToDelete.value) return

  const tier = exampleToDelete.value.tier
  clearMessage(tier)
  isDeleting.value = true
  pendingTier.value = tier
  pendingAction.value = 'delete'

  try {
    await $fetch(`/api/admin/pricing-examples/${tier}`, { method: 'DELETE' })
    urlDrafts.value[tier] = ''
    exampleToDelete.value = null
    await refresh()
    setMessage(tier, 'ok', t('admin.pricingExamples.deleted'))
  } catch (requestError: any) {
    setMessage(tier, 'error', getRequestErrorMessage(requestError, t('admin.pricingExamples.deleteError')))
  } finally {
    isDeleting.value = false
    pendingTier.value = null
    pendingAction.value = null
  }
}

const isBusy = (tier: string) => pendingTier.value === tier
</script>

<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <NuxtLink
        to="/admin/"
        class="group mb-8 flex w-fit items-center gap-2 text-caption uppercase tracking-[0.18em] text-ivory-muted transition-colors hover:text-brass-light"
        style="--i: 0"
      >
        <span class="rtl-mirror inline-block transition-transform duration-500 group-hover:-translate-x-1" aria-hidden="true">←</span>
        {{ t('admin.backToDashboard') }}
      </NuxtLink>

      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        {{ t('admin.pricingExamples.eyebrow') }}
      </p>
      <h1 class="heading-2 mb-4 text-ivory" style="--i: 1">
        {{ t('admin.pricingExamples.title') }}
      </h1>
      <p class="mb-10 max-w-2xl text-body text-ivory-muted" style="--i: 1">
        {{ t('admin.pricingExamples.text') }}
      </p>

      <p
        v-if="loadError"
        class="mb-8 text-caption text-red-400"
        role="alert"
      >
        {{ t('admin.pricingExamples.loadError') }}
      </p>

      <div class="space-y-6">
        <article
          v-for="(example, index) in examples"
          :key="example.tier"
          class="admin-card p-6 sm:p-8"
          :style="{ '--i': index + 2 }"
        >
          <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="eyebrow mb-3">
                {{ t('admin.pricingExamples.tierLabel') }}
              </p>
              <h2 class="heading-3 text-ivory">
                {{ tierName(example.tier) }}
              </h2>
            </div>
            <p
              class="text-caption uppercase tracking-[0.16em]"
              :class="example.configured ? 'text-brass-light' : 'text-ivory-subtle'"
            >
              {{ example.configured ? t('admin.pricingExamples.configured') : t('admin.pricingExamples.empty') }}
            </p>
          </div>

          <div class="mb-6 border-y border-[var(--border-color)] py-4 text-body text-ivory-muted">
            <template v-if="example.mode === 'upload' && example.fileName">
              <p class="text-ivory">
                {{ example.fileName }}
                <span v-if="example.fileSize" class="text-ivory-muted"> · {{ formatSize(example.fileSize) }}</span>
              </p>
              <p v-if="example.updatedAt" class="mt-1 text-caption text-ivory-subtle">
                {{ t('admin.pricingExamples.updated') }} {{ formatDate(example.updatedAt) }}
              </p>
              <a
                v-if="example.url"
                :href="example.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 inline-flex text-caption font-semibold uppercase tracking-[0.18em] text-brass-light transition-colors hover:text-ivory"
              >
                {{ t('admin.pricingExamples.openPdf') }}
                <span class="rtl-mirror ms-2 inline-block" aria-hidden="true">↗</span>
              </a>
            </template>

            <template v-else-if="example.mode === 'url' && example.externalUrl">
              <p class="break-all text-ivory">
                {{ example.externalUrl }}
              </p>
              <p v-if="example.updatedAt" class="mt-1 text-caption text-ivory-subtle">
                {{ t('admin.pricingExamples.updated') }} {{ formatDate(example.updatedAt) }}
              </p>
              <a
                :href="example.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 inline-flex text-caption font-semibold uppercase tracking-[0.18em] text-brass-light transition-colors hover:text-ivory"
              >
                {{ t('admin.pricingExamples.open') }}
                <span class="rtl-mirror ms-2 inline-block" aria-hidden="true">↗</span>
              </a>
            </template>

            <p v-else>
              {{ t('admin.pricingExamples.empty') }}
            </p>
          </div>

          <div class="grid gap-6 lg:grid-cols-2">
            <label class="admin-field block">
              <span class="admin-label">{{ t('admin.pricingExamples.uploadLabel') }}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                class="mt-3 block w-full text-caption text-ivory-muted file:me-4 file:rounded-[6px] file:border-0 file:bg-[#B91C1C] file:px-4 file:py-2 file:text-[12px] file:font-bold file:uppercase file:tracking-[0.04em] file:text-[#F6F3EF] hover:file:bg-[#D32929]"
                :disabled="isBusy(example.tier)"
                @change="uploadPdf(example.tier, $event)"
              >
              <span class="mt-2 block text-caption text-ivory-subtle">
                {{ t('admin.pricingExamples.uploadHint') }}
              </span>
              <span
                v-if="isBusy(example.tier) && pendingAction === 'upload'"
                class="mt-2 block text-caption text-brass-light"
              >
                {{ t('admin.uploading') }}
              </span>
            </label>

            <form class="admin-field" @submit.prevent="saveUrl(example.tier)">
              <label class="block">
                <span class="admin-label">{{ t('admin.pricingExamples.urlLabel') }}</span>
                <input
                  v-model="urlDrafts[example.tier]"
                  type="url"
                  inputmode="url"
                  :placeholder="t('admin.pricingExamples.urlPlaceholder')"
                  class="admin-input"
                  :disabled="isBusy(example.tier)"
                >
              </label>
              <button
                type="submit"
                class="btn-outline mt-5"
                :disabled="isBusy(example.tier)"
              >
                {{ isBusy(example.tier) && pendingAction === 'url' ? t('admin.saving') : t('admin.pricingExamples.saveUrl') }}
              </button>
            </form>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-5">
            <button
              v-if="example.configured"
              type="button"
              class="btn-ghost"
              :disabled="isBusy(example.tier)"
              @click="askDelete(example)"
            >
              {{ t('admin.delete') }}
            </button>
            <p
              v-if="messages[example.tier]"
              class="text-caption"
              :class="messages[example.tier]?.type === 'error' ? 'text-red-400' : 'text-brass-light'"
              :role="messages[example.tier]?.type === 'error' ? 'alert' : 'status'"
            >
              {{ messages[example.tier]?.type === 'ok' ? '✓ ' : '' }}{{ messages[example.tier]?.text }}
            </p>
          </div>
        </article>
      </div>
    </div>

    <ConfirmDialog
      :open="Boolean(exampleToDelete)"
      :title="t('admin.pricingExamples.deleteTitle')"
      :message="t('admin.pricingExamples.deleteMessage', { name: exampleToDelete ? tierName(exampleToDelete.tier) : '' })"
      :confirm-label="t('admin.delete')"
      :cancel-label="t('admin.cancel')"
      :pending="isDeleting"
      @confirm="deleteExample"
      @cancel="cancelDelete"
    />
  </section>
</template>
