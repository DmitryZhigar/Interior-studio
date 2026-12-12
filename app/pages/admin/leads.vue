<script setup lang="ts">
const { t, currentLocale } = useLocale()

definePageMeta({
  middleware: 'admin',
  pageTransition: false
})

useHead(() => ({ title: `${t('admin.leads.title')} — ${t('admin.eyebrow')}` }))

type Lead = {
  id: number
  name: string
  email: string | null
  phone: string | null
  message: string
  status: string
  emailStatus: string
  createdAt: string
}

const { data: leads, refresh, error: loadError } = await useFetch<Lead[]>('/api/admin/leads', {
  default: () => []
})

const error = ref('')
const pendingId = ref<number | null>(null)
const isDeleting = ref(false)
const leadToDelete = ref<Lead | null>(null)

const formatDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat(currentLocale.value.htmlLang, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}

const emailNote = (status: string) => {
  if (status === 'sent') return t('admin.leads.emailSent')
  if (status === 'failed') return t('admin.leads.emailFailed')
  if (status === 'skipped') return t('admin.leads.emailSkipped')
  return t('admin.leads.emailPending')
}

const setStatus = async (lead: Lead, status: 'new' | 'processed') => {
  error.value = ''
  pendingId.value = lead.id

  try {
    await $fetch(`/api/admin/leads/${lead.id}`, {
      method: 'PATCH',
      body: { status }
    })
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.leads.updateError'))
  } finally {
    pendingId.value = null
  }
}

const askDelete = (lead: Lead) => {
  leadToDelete.value = lead
}

const cancelDelete = () => {
  if (!isDeleting.value) leadToDelete.value = null
}

const deleteLead = async () => {
  if (!leadToDelete.value) return

  error.value = ''

  try {
    isDeleting.value = true
    await $fetch(`/api/admin/leads/${leadToDelete.value.id}`, { method: 'DELETE' })
    leadToDelete.value = null
    await refresh()
  } catch (requestError: any) {
    error.value = getRequestErrorMessage(requestError, t('admin.leads.deleteError'))
  } finally {
    isDeleting.value = false
  }
}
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
        {{ t('admin.eyebrow') }}
      </p>
      <h1 class="heading-2 mb-12 text-ivory" style="--i: 1">
        {{ t('admin.leads.title') }}
      </h1>

      <p
        v-if="error || loadError"
        class="mb-8 text-caption text-red-400"
        role="alert"
        style="--i: 2"
      >
        {{ error || t('admin.leads.loadError') }}
      </p>

      <p
        v-if="!leads?.length"
        class="text-body text-ivory-muted"
        style="--i: 2"
      >
        {{ t('admin.leads.empty') }}
      </p>

      <ul
        v-else
        class="space-y-4"
        style="--i: 2"
      >
        <li
          v-for="lead in leads"
          :key="lead.id"
          class="admin-card p-6 sm:p-8"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-3">
            <p
              class="text-caption font-semibold uppercase tracking-[0.18em]"
              :class="lead.status === 'processed' ? 'text-ivory-subtle' : 'text-brass-light'"
            >
              {{ lead.status === 'processed' ? t('admin.leads.statusProcessed') : t('admin.leads.statusNew') }}
            </p>
            <time
              :datetime="lead.createdAt"
              class="text-caption text-ivory-subtle"
            >
              {{ t('admin.leads.received') }} {{ formatDate(lead.createdAt) }}
            </time>
          </div>

          <h2 class="mt-4 font-display text-h3 text-ivory">
            {{ lead.name }}
          </h2>

          <dl class="mt-4 space-y-2 text-body text-ivory-muted">
            <div
              v-if="lead.email"
              class="flex flex-wrap gap-x-3"
            >
              <dt class="text-ivory-subtle">
                {{ t('admin.leads.email') }}
              </dt>
              <dd dir="ltr">
                <a
                  :href="`mailto:${lead.email}`"
                  class="link-underline break-all hover:text-brass-light"
                >{{ lead.email }}</a>
              </dd>
            </div>
            <div
              v-if="lead.phone"
              class="flex flex-wrap gap-x-3"
            >
              <dt class="text-ivory-subtle">
                {{ t('admin.leads.phone') }}
              </dt>
              <dd dir="ltr">
                <a
                  :href="`tel:${lead.phone.replace(/\s+/g, '')}`"
                  class="link-underline hover:text-brass-light"
                >{{ lead.phone }}</a>
              </dd>
            </div>
          </dl>

          <p
            v-if="lead.message"
            class="mt-5 whitespace-pre-wrap break-words text-body text-ivory"
          >
            {{ lead.message }}
          </p>

          <p class="mt-4 text-caption text-ivory-subtle">
            {{ emailNote(lead.emailStatus) }}
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button
              v-if="lead.status !== 'processed'"
              type="button"
              class="btn-primary"
              :disabled="pendingId === lead.id"
              @click="setStatus(lead, 'processed')"
            >
              {{ t('admin.leads.markProcessed') }}
            </button>
            <button
              v-else
              type="button"
              class="btn-ghost"
              :disabled="pendingId === lead.id"
              @click="setStatus(lead, 'new')"
            >
              {{ t('admin.leads.markNew') }}
            </button>
            <button
              type="button"
              class="admin-btn-danger"
              @click="askDelete(lead)"
            >
              {{ t('admin.delete') }}
            </button>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog
      :open="Boolean(leadToDelete)"
      :title="t('admin.leads.deleteTitle')"
      :message="t('admin.leads.deleteMessage', { name: leadToDelete?.name || '' })"
      :confirm-label="t('admin.yes')"
      :cancel-label="t('admin.no')"
      :pending="isDeleting"
      @confirm="deleteLead"
      @cancel="cancelDelete"
    />
  </section>
</template>
