<script setup lang="ts">
const { t } = useLocale()
const { isOpen, packageName, service, closeEstimate } = useEstimateModal()

const loading = ref(false)
const success = ref(false)

const {
  fieldErrors,
  formError,
  clearField,
  clearAll,
  validate,
  applyServerError
} = useLeadForm('estimate')

const form = ref({
  name: '',
  phone: '',
  consent: false
})

const resetForm = () => {
  form.value = { name: '', phone: '', consent: false }
}

watch(isOpen, (open) => {
  if (open) {
    success.value = false
    clearAll()
  }
})

const close = () => {
  if (!loading.value) closeEstimate()
}

const submit = async () => {
  const parts = [t('estimate.message')]
  if (packageName.value) parts.push(`${t('estimate.packageLabel')}: ${packageName.value}`)
  if (service.value) parts.push(`${t('estimate.serviceLabel')}: ${service.value}`)
  const message = parts.join('\n')

  const valid = validate({
    name: form.value.name,
    phone: form.value.phone,
    message,
    consent: form.value.consent
  })

  if (!valid) return

  try {
    loading.value = true
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: form.value.name,
        phone: form.value.phone,
        message,
        package: packageName.value || undefined,
        consent: true
      }
    })
    success.value = true
    clearAll()
    resetForm()
  } catch (error) {
    applyServerError(error)
  } finally {
    loading.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) close()
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="estimate-modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-md"
        @click.self="close"
      >
        <Transition
          name="estimate-swap"
          mode="out-in"
        >
          <div
            v-if="!success"
            key="form"
            class="estimate-panel relative w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl sm:p-10"
            role="dialog"
            aria-modal="true"
            aria-labelledby="estimate-title"
          >
            <div class="mb-8 flex items-start justify-between gap-6">
              <div>
                <p class="eyebrow mb-4">{{ t('estimate.eyebrow') }}</p>
                <h2
                  id="estimate-title"
                  class="heading-3 text-ivory"
                >
                  {{ t('estimate.title') }}
                </h2>
                <p class="mt-4 max-w-md text-body text-ivory-muted">
                  {{ t('estimate.subtitle') }}
                </p>
                <p
                  v-if="packageName || service"
                  class="mt-3 text-caption font-semibold uppercase tracking-[0.14em] text-accent"
                >
                  {{ packageName || service }}
                </p>
              </div>

              <button
                type="button"
                class="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--border-strong)] text-lg text-ivory-muted transition hover:border-accent hover:text-ivory"
                :aria-label="t('estimate.close')"
                @click="close"
              >
                &times;
              </button>
            </div>

            <form
              class="space-y-6"
              novalidate
              @submit.prevent="submit"
            >
              <div>
                <label
                  class="field"
                  :class="{ 'field--error': fieldErrors.name }"
                >
                  <input
                    id="estimate-name"
                    v-model="form.name"
                    type="text"
                    autocomplete="name"
                    placeholder=" "
                    class="field__input"
                    :aria-invalid="fieldErrors.name ? 'true' : undefined"
                    :aria-describedby="fieldErrors.name ? 'estimate-name-error' : undefined"
                    @input="clearField('name')"
                  >
                  <span class="field__label">{{ t('estimate.nameLabel') }}</span>
                  <span class="field__bar" />
                </label>
                <p
                  v-if="fieldErrors.name"
                  id="estimate-name-error"
                  class="field__error mt-2.5"
                  role="alert"
                >
                  {{ fieldErrors.name }}
                </p>
              </div>

              <div>
                <label
                  class="field"
                  :class="{ 'field--error': fieldErrors.phone }"
                >
                  <input
                    id="estimate-phone"
                    v-model="form.phone"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    placeholder=" "
                    class="field__input"
                    :aria-invalid="fieldErrors.phone ? 'true' : undefined"
                    :aria-describedby="fieldErrors.phone ? 'estimate-phone-error' : undefined"
                    @input="clearField('phone')"
                  >
                  <span class="field__label">{{ t('estimate.phoneLabel') }}</span>
                  <span class="field__bar" />
                </label>
                <p
                  v-if="fieldErrors.phone"
                  id="estimate-phone-error"
                  class="field__error mt-2.5"
                  role="alert"
                >
                  {{ fieldErrors.phone }}
                </p>
              </div>

              <div>
                <ConsentCheckbox
                  v-model="form.consent"
                  :invalid="!!fieldErrors.consent"
                  error-id="estimate-consent-error"
                  @update:model-value="clearField('consent')"
                />
                <p
                  v-if="fieldErrors.consent"
                  id="estimate-consent-error"
                  class="field__error mt-2.5"
                  role="alert"
                >
                  {{ fieldErrors.consent }}
                </p>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="btn-primary w-full"
              >
                {{ loading ? t('estimate.sending') : t('estimate.submit') }}
              </button>

              <p
                v-if="formError"
                class="field__error"
                role="alert"
              >
                {{ formError }}
              </p>
            </form>
          </div>

          <LeadSuccessPanel
            v-else
            key="success"
            @close="close"
          />
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.estimate-modal-enter-active,
.estimate-modal-leave-active {
  transition: opacity 0.3s var(--ease-out-expo);
}

.estimate-modal-enter-active .estimate-panel,
.estimate-modal-leave-active .estimate-panel,
.estimate-modal-enter-active :deep(.lead-success),
.estimate-modal-leave-active :deep(.lead-success) {
  transition: transform 0.4s var(--ease-out-expo), opacity 0.3s ease;
}

.estimate-modal-enter-from,
.estimate-modal-leave-to {
  opacity: 0;
}

.estimate-modal-enter-from .estimate-panel,
.estimate-modal-leave-to .estimate-panel,
.estimate-modal-enter-from :deep(.lead-success),
.estimate-modal-leave-to :deep(.lead-success) {
  transform: translateY(16px);
  opacity: 0;
}

.estimate-swap-enter-active,
.estimate-swap-leave-active {
  transition: opacity 0.25s var(--ease-out-expo), transform 0.3s var(--ease-out-expo);
}

.estimate-swap-enter-from,
.estimate-swap-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
