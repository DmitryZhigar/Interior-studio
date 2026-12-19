<script setup lang="ts">
const { t } = useLocale()

const form = ref({
  name: '',
  phone: '',
  area: '',
  consent: false
})

const loading = ref(false)
const success = ref(false)

const {
  fieldErrors,
  formError,
  clearField,
  clearAll,
  validate,
  applyServerError
} = useLeadForm('home')

const submit = async () => {
  success.value = false

  const valid = validate({
    name: form.value.name,
    phone: form.value.phone,
    area: form.value.area,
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
        area: form.value.area,
        consent: true
      }
    })
    success.value = true
    clearAll()
    form.value = { name: '', phone: '', area: '', consent: false }
  } catch (error) {
    applyServerError(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="home-lead-form rounded-[8px] border border-[#ffffff2e] bg-[#ffffff0d] p-8">
    <h3 class="text-[23px] font-semibold text-[#F6F3EF]">{{ t('home.formTitle') }}</h3>
    <p class="mt-[18px] text-[14px] font-normal text-[#BDB7AF]">{{ t('home.formText') }}</p>

    <form
      class="mt-[18px] flex flex-col gap-[18px]"
      novalidate
      @submit.prevent="submit"
    >
      <div>
        <label
          class="field"
          :class="{ 'field--error': fieldErrors.name }"
        >
          <span class="field__label">{{ t('home.formName') }}</span>
          <input
            id="home-name"
            v-model="form.name"
            type="text"
            autocomplete="name"
            :placeholder="t('home.formNamePlaceholder')"
            class="field__input"
            :aria-invalid="fieldErrors.name ? 'true' : undefined"
            :aria-describedby="fieldErrors.name ? 'home-name-error' : undefined"
            @input="clearField('name')"
          >
        </label>
        <p
          v-if="fieldErrors.name"
          id="home-name-error"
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
          <span class="field__label">{{ t('home.formPhone') }}</span>
          <input
            id="home-phone"
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            :placeholder="t('home.formPhonePlaceholder')"
            class="field__input"
            :aria-invalid="fieldErrors.phone ? 'true' : undefined"
            :aria-describedby="fieldErrors.phone ? 'home-phone-error' : undefined"
            @input="clearField('phone')"
          >
        </label>
        <p
          v-if="fieldErrors.phone"
          id="home-phone-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.phone }}
        </p>
      </div>

      <div>
        <label
          class="field"
          :class="{ 'field--error': fieldErrors.area }"
        >
          <span class="field__label">{{ t('home.formArea') }}</span>
          <input
            id="home-area"
            v-model="form.area"
            type="text"
            inputmode="decimal"
            :placeholder="t('home.formAreaPlaceholder')"
            class="field__input"
            :aria-invalid="fieldErrors.area ? 'true' : undefined"
            :aria-describedby="fieldErrors.area ? 'home-area-error' : undefined"
            @input="clearField('area')"
          >
        </label>
        <p
          v-if="fieldErrors.area"
          id="home-area-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.area }}
        </p>
      </div>

      <div>
        <ConsentCheckbox
          v-model="form.consent"
          :invalid="!!fieldErrors.consent"
          error-id="home-consent-error"
          @update:model-value="clearField('consent')"
        />
        <p
          v-if="fieldErrors.consent"
          id="home-consent-error"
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
        {{ loading ? t('contact.sending') : t('home.formSubmit') }}
      </button>

      <p
        v-if="formError"
        class="field__error"
        role="alert"
      >
        {{ formError }}
      </p>
    </form>

    <LeadSuccessModal
      :open="success"
      @close="success = false"
    />
  </div>
</template>
